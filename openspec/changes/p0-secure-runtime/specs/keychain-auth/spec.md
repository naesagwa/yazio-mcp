## ADDED Requirements

### Requirement: Keychain access

The server SHALL obtain initial credentials from Keychain.

#### Scenario: Keychain is locked

- **WHEN** Keychain is locked
- **THEN** sign-in fails safely without using an environment password.

### Requirement: Refresh token persistence

The server SHALL persist the latest refresh token in Keychain.

#### Scenario: the authorization server rotates the token

- **WHEN** the authorization server rotates the token
- **THEN** the next process uses the new token.

### Requirement: Passwordless sessions

The server SHALL prefer the stored refresh token until a definitive rejection.

#### Scenario: a network failure interrupts refresh

- **WHEN** a network failure interrupts refresh
- **THEN** the token remains stored and no password is requested.
