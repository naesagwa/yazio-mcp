import Foundation
import LocalAuthentication
import Security

private enum RuntimeError: Error {
    case unavailable
}

private func stringArg(_ env: napi_env?, _ value: napi_value?) throws -> String {
    var size = 0
    guard napi_get_value_string_utf8(env, value, nil, 0, &size) == napi_ok, size > 0 else {
        throw RuntimeError.unavailable
    }
    var bytes = [CChar](repeating: 0, count: size + 1)
    guard napi_get_value_string_utf8(env, value, &bytes, size + 1, nil) == napi_ok else {
        throw RuntimeError.unavailable
    }
    return bytes.withUnsafeBytes { String(decoding: $0.prefix(size), as: UTF8.self) }
}

private struct KeychainItem {
    let query: [String: Any]

    init(account: String, field: String) {
        let context = LAContext()
        context.interactionNotAllowed = true
        query = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: "yazio-mcp.\(field)",
            kSecAttrAccount as String: account,
            kSecUseAuthenticationContext as String: context,
        ]
    }

    func read() throws -> String? {
        var request = query
        request[kSecReturnData as String] = true
        var result: CFTypeRef?
        let status = SecItemCopyMatching(request as CFDictionary, &result)
        if status == errSecItemNotFound { return nil }
        guard status == errSecSuccess, let data = result as? Data,
              !data.isEmpty, let text = String(data: data, encoding: .utf8) else {
            throw RuntimeError.unavailable
        }
        return text
    }

    func save(_ token: String) throws {
        let update = [kSecValueData as String: Data(token.utf8)]
        var status = SecItemUpdate(query as CFDictionary, update as CFDictionary)
        if status == errSecItemNotFound {
            var request = query
            request[kSecValueData as String] = Data(token.utf8)
            status = SecItemAdd(request as CFDictionary, nil)
        }
        guard status == errSecSuccess else { throw RuntimeError.unavailable }
    }
}

private func item(_ env: napi_env?, _ info: napi_callback_info?) -> napi_value? {
    do {
        var args = [napi_value?](repeating: nil, count: 3)
        var count = args.count
        guard napi_get_cb_info(env, info, &count, &args, nil, nil) == napi_ok,
              count == 2 || count == 3 else { throw RuntimeError.unavailable }
        let account = try stringArg(env, args[0])
        let field = try stringArg(env, args[1])
        guard ["login", "password", "refresh"].contains(field) else { throw RuntimeError.unavailable }
        let entry = KeychainItem(account: account, field: field)
        if count == 3 {
            guard field == "refresh" else { throw RuntimeError.unavailable }
            try entry.save(stringArg(env, args[2]))
            return nil
        }
        guard let text = try entry.read() else { return nil }
        var result: napi_value?
        guard napi_create_string_utf8(env, text, text.utf8.count, &result) == napi_ok else {
            throw RuntimeError.unavailable
        }
        return result
    } catch {
        napi_throw_error(env, nil, "KEYCHAIN_UNAVAILABLE")
        return nil
    }
}

// Only the MCP process enters Seatbelt. The existing IPC pipe to the HTTPS helper stays open.
private func isolate(_ env: napi_env?, _ info: napi_callback_info?) -> napi_value? {
    let profile = "(version 1)(allow default)(deny network*)(deny process-exec)(deny process-fork)"
    if apply_sandbox_profile(profile) != 0 {
        napi_throw_error(env, nil, "SANDBOX_FAILED")
    }
    return nil
}

@_cdecl("napi_register_module_v1")
public func registerModule(_ env: napi_env?, _ exports: napi_value?) -> napi_value? {
    let callbacks: [(String, napi_callback)] = [("isolate", isolate), ("item", item)]
    for (name, callback) in callbacks {
        var function: napi_value?
        guard napi_create_function(env, name, name.utf8.count, callback, nil, &function) == napi_ok,
              napi_set_named_property(env, exports, name, function) == napi_ok else {
            napi_throw_error(env, nil, "RUNTIME_UNAVAILABLE")
            return nil
        }
    }
    return exports
}
