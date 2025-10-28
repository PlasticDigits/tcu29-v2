# TCU29 Swap Frontend

A Web3 dApp built with React, TypeScript, and Vite for swapping USDT and TCU29 tokens on the Binance Smart Chain (BSC).

## Features

- Swap USDT and TCU29 tokens with guardian and manager tools
- Real-time price updates via oracle integration
- Role-based access control (Guardian and Manager roles)
- Wallet connection via RainbowKit
- Responsive UI built with Tailwind CSS

## Tech Stack

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Web3**: RainbowKit, Wagmi, Viem
- **State Management**: Zustand, React Query
- **UI Components**: Headless UI, Heroicons

## Prerequisites

- Node.js (version specified in `.nvmrc`)
- npm or yarn
- A BSC RPC endpoint (optional, fallbacks are provided)

## Local Development

### 1. Set Up Node Version

If you're using `nvm`, switch to the recommended Node version:

```bash
nvm use
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Variables

**Note**: Default values are already configured in `src/lib/constants.ts`. You only need to override them if you're using different addresses or networks.

Create a `.env` file in the `frontend` directory with the following variables:

```env
# Contract Addresses
VITE_TCU_SWAP_ADDRESS=0x1164aE278D59ec514024A03730fA2E0d54229422
VITE_ACCESS_MANAGER_ADDRESS=0x57c2AC2d2D65AFEa8789e7381b26676d3BE0b282
VITE_ORACLE_ADDRESS=0x0F7b4081E023d5962A7CeA0C3530D5deb016779e

# Network Configuration
VITE_CHAIN_ID=56
VITE_BSC_RPC_URL=https://bsc-dataseed.bnbchain.org

# Optional: Oracle Age Limit (default: 3600 seconds)
VITE_MAX_ORACLE_AGE_SECONDS=3600
```

### 4. Run Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### 5. Build for Production

```bash
npm run build
```

The production build will be in the `dist` directory.

### 6. Preview Production Build

```bash
npm run preview
```

## Deploy to Render

### Setup Instructions

1. **Create a New Static Site** on [Render Dashboard](https://dashboard.render.com)

2. **Connect Your Repository**
   - Link your GitHub/GitLab repository
   - Set the root directory to `frontend`

3. **Build Configuration**
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`

4. **Environment Variables**
   Add the following environment variables in Render's dashboard:
   ```
   VITE_TCU_SWAP_ADDRESS=0x1164aE278D59ec514024A03730fA2E0d54229422
   VITE_ACCESS_MANAGER_ADDRESS=0x57c2AC2d2D65AFEa8789e7381b26676d3BE0b282
   VITE_ORACLE_ADDRESS=0x0F7b4081E023d5962A7CeA0C3530D5deb016779e
   VITE_CHAIN_ID=56
   VITE_BSC_RPC_URL=https://bsc-dataseed.bnbchain.org
   VITE_MAX_ORACLE_AGE_SECONDS=3600
   ```

5. **Deploy**
   - Click "Create Static Site"
   - Render will automatically build and deploy your app
   - Updates will be triggered on each push to your main branch

### Important Notes for Render

- **Static Site Hosting**: This project is built as a static site and doesn't require a server
- **Environment Variables**: All `VITE_*` variables are injected at build time and embedded in the client bundle
- **Custom Domain**: You can add a custom domain in the Render dashboard
- **Automatic HTTPS**: Render provides SSL certificates automatically

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally
- `npm run lint` - Run ESLint

## Project Structure

```
frontend/
├── src/
│   ├── components/    # React components
│   ├── hooks/         # Custom React hooks
│   ├── lib/           # Utilities and constants
│   ├── providers/     # Web3 providers (RainbowKit, Wagmi)
│   ├── state/         # Zustand stores
│   └── routes.tsx     # Route definitions
├── public/            # Static assets
└── dist/              # Production build output
```

## License

See LICENSE file for details.
