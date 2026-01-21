# Encompass API Clients

Shared API clients for Encompass services. These clients extend `BaseAPI` from `@ccm-engineering/test-automation-core`.

## Installation

```bash
npm install --save-dev @ccm-engineering/encompass-api-test-clients
```

## Usage

```typescript
import { EncompassAPI } from '@ccm-engineering/encompass-api-test-clients';

const api = new EncompassAPI();
await api.initializeWithAuth();

const loan = await api.getLoan('12345');
```

## Available APIs

- `EncompassAPI` - Main Encompass loan management API

## Development

```bash
# Install dependencies
npm install

# Build the package
npm run build

# Publish to GitHub Packages
npm publish
```
