# Yazio MCP for macOS

**Before connecting, understand that the model can read, change and delete your Yazio data.** One connection grants access to the operations below. Reads need no additional approval. Each mutation requires fresh confirmation from a trusted host. This CLI has no confirmation provider yet, so all mutations fail closed. Model messages and tool arguments cannot approve a change.

This is an unofficial local fork. It uses an undocumented API. Account profile access is blocked. Returned diary text can still contain personal information. Only connect a client you trust.

## Build and configure

Use macOS, Xcode Command Line Tools and Node.js 24 or newer with its matching headers. From the repository root run

```sh
npm ci
npm test
npm run build
node -p 'process.execPath'
node -p 'require("node:path").resolve("dist/index.js")'
```

Use the two printed paths below. Keep the whole build together. Only the build and development checks use npm.

In Keychain Access, create two generic password items in the login keychain. Use account name `default` for both. Set the item name (service) to `yazio-mcp.login` for the Yazio login and `yazio-mcp.password` for the password. Enter each value in the password field. Configure access for the selected Node executable only. Other scripts using that executable may share its Keychain access. Use a dedicated Node installation if needed. Unlock the keychain before starting. The server maintains `yazio-mcp.refresh` under the same account. For another account set `YAZIO_ACCOUNT` to a separate local alias and use that alias for both items. Never put credentials in the client configuration.

## Codex

In the Codex configuration use absolute paths. The example limits access to two reads.

```toml
[mcp_servers.yazio]
command = "/absolute/path/to/node"
args = ["/absolute/path/to/yazio-mcp/dist/index.js"]
enabled_tools = ["get_user_goals", "get_user_note"]

[mcp_servers.yazio.env]
YAZIO_ENABLED_TOOLS = "get_user_goals,get_user_note"
```

Codex `enabled_tools` filters client tools. Set the server variable too to restrict resources and prompts that depend on the same operations. An empty server list disables all operations. Omit both lists for the default grant. For other stdio clients use the same command, arguments and environment.

```json
{
  "mcpServers": {
    "yazio": {
      "command": "/absolute/path/to/node",
      "args": ["/absolute/path/to/yazio-mcp/dist/index.js"],
      "env": { "YAZIO_ENABLED_TOOLS": "get_user_goals,get_user_note" }
    }
  }
}
```

Verify discovery and request goals. A missing or revoked refresh token triggers Keychain sign-in. Temporary refresh failures stop the request without reading the password. After verifying the new setup, remove any old password configuration and disable the previous server.

## Network isolation and rollback

The local CLI starts a separate HTTPS helper and applies a process-local macOS Seatbelt policy before accepting MCP traffic. Direct networking and child execution are denied in the MCP process. Only the helper can send requests, using the fixed origin `https://yzapi.yazio.com:443` without redirects. Keep the helper and native module with the trusted build. The exported library alone does not install this policy.

The native sandbox API is deprecated. Startup fails if macOS refuses the policy, including when another sandbox prevents installation. Do not bypass the guard. Run `node test/runtime.mjs` after building to verify isolation on your Mac. It checks startup without package managers, tests socket denials, sends credential-free requests to OAuth and goals, and checks independent Node connectivity. HTTP 400 and 401 are expected for the unsigned probes.

For an authenticated check, run `node test/live-goals.mjs default` with a configured test alias. This signs in, stores any rotated refresh token and reads the goals once. Only a status code is printed.

To roll back, disconnect the client and stop the server. Its process policy ends on exit. Restore a verified local build and its matching configuration. Remove the three Keychain items for the alias if retiring the connection.

## 🛠️ Available Tools

| Tool | Description | Key Parameters |
|------|-------------|----------------|
| **👤 Settings & Goals** | | |
| `get_user_settings` | Get user preferences | - |
| `get_user_dietary_preferences` | Get dietary preferences | - |
| `get_user_goals` | Get nutrition goals | `date` (optional) |
| `set_user_goals` | Change some of your daily goals from a date on | `goals`, `date` (optional) |
| `get_user_streak` | Get your tracking streak by day | - |
| `get_user_fastings` | Get your fasting timer and completed fasts | - |
| | | |
| **🔍 Food & Product Search** | | |
| `search_products` | Search food database | `query` |
| `get_product` | Get detailed product info | `id` |
| `get_user_suggested_products` | Get suggested products for a meal | `date`, `daytime`, `limit` (all optional) |
| `get_user_products` | Get your own products | - |
| `create_product` | Create a custom product from label values per 100 g/ml | `name`, `category`, `energy_per_100`, `protein_per_100`, `fat_per_100`, `carb_per_100` |
| `delete_user_product` | Delete one of your products | `id` |
| | | |
| **📝 Food Diary** | | |
| `get_user_consumed_items` | Get food entries for a date, with names and nutrients | `date` |
| `get_user_consumed_items_latest` | Get recently logged items | - |
| `get_user_daily_summary` | Get daily nutrition summary | `date` |
| `get_user_daily_nutrients` | Get daily energy and macro totals for a date range, plus other nutrients on request | `start`, `end` (optional), `nutrients` (optional) |
| `get_user_water_intake` | Get water intake | `date` |
| `add_user_consumed_item` | Add food to your log | `product_id`, `amount`, `date`, `daytime` |
| `add_quick_entry` | Log a one-off entry with total nutrition, without a product ("quick add") | `name`, `date`, `daytime`, `energy` |
| `add_user_consumed_recipe` | Log portions of a recipe | `recipe_id`, `portion_count`, `date`, `daytime` |
| `add_user_consumed_meal` | Log all items of a saved meal | `meal_id`, `date`, `daytime` |
| `add_user_water_intake` | Add water intake entry (cumulative value in ml) | `date`, `water_intake` |
| `update_user_consumed_item` | Change the amount, serving or meal of a diary entry | `id`, `daytime`, `amount` or `portion_count` |
| `remove_user_consumed_item` | Remove food from log | `itemId` |
| | | |
| **🥣 Recipes** | | |
| `get_user_recipes` | Get your own recipes | - |
| `get_recipe` | Get a recipe with ingredients and nutrients | `id` |
| `search_recipes` | Search Yazio recipes by English name | `query`, `limit` (optional) |
| `create_user_recipe` | Create a recipe from products; nutrients per portion are calculated | `name`, `portion_count`, `ingredients` |
| `update_user_recipe` | Replace one of your recipes; nutrients are recalculated | `id`, `name`, `portion_count`, `ingredients` |
| `delete_user_recipe` | Delete one of your own recipes | `id` |
| | | |
| **🍽️ Saved Meals** | | |
| `get_user_meals` | Get your saved meals | - |
| `create_user_meal` | Save a set of products as a meal | `name`, `products` |
| `delete_user_meal` | Delete a saved meal | `id` |
| | | |
| **⭐ Favorites** | | |
| `get_user_favorites` | Get your favorite products and recipes | - |
| `add_user_favorite_product` | Add a product to favorites | `product_id`, `amount` |
| `add_user_favorite_recipe` | Add a recipe to favorites | `recipe_id`, `portion_count` |
| `remove_user_favorite_product` | Remove a product from favorites | `product_id` |
| `remove_user_favorite_recipe` | Remove a recipe from favorites | `id` |
| | | |
| **⚖️ Weight & Body** | | |
| `get_user_weight` | Get the last weight entry up to a date | `date` (optional) |
| `get_user_weight_history` | Get all weight entries in a date range | `start`, `end` (optional) |
| `get_user_body_values` | Get every body value of a day | `date` (optional) |
| `get_user_body_value_history` | Get all entries of one body value type in a date range | `type`, `start`, `end` (optional) |
| `add_user_weight` | Log a weight measurement in kg | `date`, `weight` |
| `add_user_body_value` | Log body fat, muscle, blood glucose or a circumference, in metric units | `type`, `date`, `value` |
| `update_user_body_value` | Change a weight or body value entry | `id`, `value` or `systolic` and `diastolic` |
| `delete_user_weight` | Delete a weight entry | `id` |
| `delete_user_body_value` | Delete a body value entry | `id` |
| | | |
| **🏃‍♂️ Exercise & Activity** | | |
| `get_user_exercises` | Get exercise data | `date` |
| `add_user_exercise` | Log a Yazio training or a custom exercise | `date`, `name`, `duration`, `energy` |
| `set_user_activity` | Set the day's total steps or activity energy (replaces the day's values) | `date`, `steps`, `energy` |
| `delete_user_exercise` | Delete an exercise entry | `id` |
| | | |
| **📓 Diary Notes** | | |
| `get_user_note` | Get the diary note and feeling tags for a date | `date` |
| `set_user_note` | Set the diary note and/or feeling tags for a date; `note: null` and `tags: []` clear the day | `date`, `note`, `tags` |

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.
