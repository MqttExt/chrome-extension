# MQTT Ext Chrome Extension

<img src="https://avatars.githubusercontent.com/u/300101026?s=200&v=4" style="width: 100px" alt="logo" />

MqttExt is a Chrome extension that helps developers connect to MQTT brokers, publish and subscribe to topics, and inspect MQTT messages in real time. It provides a simple and efficient way to debug, test, and monitor MQTT communication directly from your browser.

### Features

#### MQTT Broker Connection

* Connect to MQTT brokers with support for authentication and secure connections.

#### Publish & Subscribe

* Publish messages and subscribe to topics in real time.

#### Live Message Inspector

* View incoming and outgoing MQTT messages with formatted payloads.

#### Topic Explorer

* Browse and monitor MQTT topics with an organized interface.

#### Developer Friendly

* Designed for debugging, testing, and monitoring MQTT-based applications.

### Usage

After installing the extension, click the **MqttExt** icon from your browser toolbar. Configure your MQTT broker, connect, and start publishing or subscribing to topics instantly.

### Desktop app (Windows & macOS)

The same interface also ships as a standalone desktop app built with Electron. It loads the static build from `out/` and keeps brokers, subscriptions, and history between launches.

| Command | What it does |
| --- | --- |
| `npm run desktop:start` | Builds the web app and opens it in an Electron window |
| `npm run desktop:dist:win` | Builds the Windows installer and portable `.exe` into `release/` (run on Windows) |
| `npm run desktop:dist:mac` | Builds `.dmg` and `.zip` for Intel and Apple Silicon into `release/` (run on macOS) |

macOS packages can only be built on a Mac. The **Desktop apps** GitHub Actions workflow builds both platforms: run it from the Actions tab or push a `desktop-v*` tag, then download the installers from the run's artifacts.

The builds are not signed with a paid certificate yet. On Windows, SmartScreen may warn on first launch (**More info → Run anyway**). On macOS, right-click the app and choose **Open** the first time, or allow it under **System Settings → Privacy & Security**.

### Contribute

If you find MqttExt useful, consider starring the repository and contributing to its development.

<img src="https://images.squarespace-cdn.com/content/v1/5e7135caec915516f2aaf65b/1629989144550-XCZ1KB3SCB7H9QJJQ24N/mqtt-ver.png?format=1000w" style="width: 100px" alt="logo" />

[<img src="https://developer.chrome.com/static/docs/webstore/branding/image/YT2Grfi9vEBa2wAPzhWa.png" style="width: 200px" alt="chrome-extension"  />](https://chromewebstore.google.com/detail/mqtt-ext/pbnecbbbbffggkjnnchgdnfljodbdakc)


### Version & Active User Count
![Chrome Web Store Version](https://img.shields.io/chrome-web-store/v/pbnecbbbbffggkjnnchgdnfljodbdakc?logo=google-chrome&logoColor=white&label=%20&color=e63c3e)

![Chrome Web Store Users](https://img.shields.io/chrome-web-store/users/pbnecbbbbffggkjnnchgdnfljodbdakc?label=Chrome%20Users&color=e63c3e)
