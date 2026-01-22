# Clock Widget

A minimal, translucent, always-on-top clock and timer widget for Windows and macOS.

![Clock Widget Preview](docs/preview.png)

## Features

- **Always-on-top** – Stays visible over all other windows
- **Translucent glass design** – Non-intrusive, modern aesthetic
- **Dual modes** – Clock (HH:MM:SS) and Pomodoro timer (25:00)
- **Global shortcuts** – Control from anywhere
- **Zero distractions** – No menus, no taskbar icon, no chrome
- **Lightweight** – ~15MB bundle, ~30MB RAM

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+Shift+T` (Win) / `Cmd+Shift+T` (Mac) | Toggle show/hide |
| `Ctrl+Shift+R` (Win) / `Cmd+Shift+R` (Mac) | Reset timer |
| `Space` | Start/pause timer (when focused) |
| `Escape` | Toggle between clock and timer mode |

## Quick Start

### Prerequisites

1. **Node.js** (v18 or later)
   - Download from https://nodejs.org/

2. **Rust** (latest stable)
   ```bash
   # Windows (PowerShell as Admin)
   winget install Rustlang.Rust.MSVC
   
   # macOS
   curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
   ```

3. **Build tools**
   
   **Windows:**
   - Install [Visual Studio Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/)
   - Select "Desktop development with C++" workload
   
   **macOS:**
   ```bash
   xcode-select --install
   ```

### Installation

```bash
# Clone or download the project
cd clock-widget

# Install dependencies
npm install

# Run in development mode
npm run tauri dev
```

### Building for Production

```bash
# Build optimized binary
npm run tauri build
```

Output locations:
- **Windows:** `src-tauri/target/release/clock-widget.exe`
- **macOS:** `src-tauri/target/release/bundle/dmg/`

## Project Structure

```
clock-widget/
├── src/                      # Frontend (Vite + Vanilla JS)
│   ├── main.js               # Clock/timer logic, shortcuts
│   └── style.css             # Glassmorphic styling
├── src-tauri/                # Backend (Rust + Tauri)
│   ├── src/
│   │   └── main.rs           # Window config, app bootstrap
│   ├── capabilities/
│   │   └── default.json      # Permission declarations
│   ├── icons/                # App icons
│   ├── Cargo.toml            # Rust dependencies
│   └── tauri.conf.json       # Tauri configuration
├── index.html                # Entry point
├── package.json              # Node dependencies
└── vite.config.js            # Vite configuration
```

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Tauri Runtime                         │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐     ┌─────────────────────────────┐   │
│  │   Rust Backend  │     │      WebView (Frontend)     │   │
│  │                 │     │                             │   │
│  │  • Window mgmt  │◄───►│  • Clock display           │   │
│  │  • OS shortcuts │     │  • Timer logic             │   │
│  │  • System tray  │     │  • UI interactions         │   │
│  │                 │     │                             │   │
│  └─────────────────┘     └─────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │  OS Integration │
                    │  • Always-on-top│
                    │  • Transparency │
                    │  • Global hotkey│
                    └─────────────────┘
```

## Configuration

Current defaults are hardcoded (as per requirements):

| Setting | Value | Location |
|---------|-------|----------|
| Timer duration | 25 minutes | `src/main.js` → `CONFIG.defaultTimerDuration` |
| Window size | 220×100 px | `src-tauri/tauri.conf.json` |
| Initial position | (100, 100) | `src-tauri/tauri.conf.json` |
| Toggle shortcut | Ctrl/Cmd+Shift+T | `src/main.js` → `CONFIG.shortcuts` |
| Reset shortcut | Ctrl/Cmd+Shift+R | `src/main.js` → `CONFIG.shortcuts` |

## Troubleshooting

### "Window doesn't appear"
- Check if another app is using `Ctrl+Shift+T`
- Try running as administrator (Windows)

### "Transparency not working on Windows"
- Ensure Windows composition is enabled
- Update graphics drivers
- Try disabling hardware acceleration in `tauri.conf.json`

### "Global shortcuts don't work"
- Some apps (like Discord) may capture shortcuts first
- Check for conflicts in system settings

### "Build fails on Windows"
- Ensure Visual Studio Build Tools are installed
- Run `rustup update` to get latest Rust
- Check Windows SDK is installed

## Development

### Hot Reload

The dev server supports hot reload:
```bash
npm run tauri dev
```

Frontend changes refresh automatically. Rust changes require restart.

### Debugging

- **Frontend:** Open DevTools with `F12` or right-click → Inspect
- **Backend:** Add `println!` statements, check terminal output

### Code Style

- Frontend: ESLint + Prettier (optional)
- Backend: `cargo fmt` + `cargo clippy`

## License

MIT License - see [LICENSE](LICENSE) for details.

## Credits

Built with:
- [Tauri](https://tauri.app/) – Native app framework
- [Vite](https://vitejs.dev/) – Frontend build tool
- [Rust](https://www.rust-lang.org/) – Backend language
