# Privacy Policy for MazeLoad

**Last Updated:** January 29, 2026

## Introduction
MazeLoad ("we", "us", or "our") provides a browser extension that allows users to manage downloads on their self-hosted PyLoad instances. We are committed to protecting your privacy. This Privacy Policy explains how your information is handled.

## Data Collection and Usage
MazeLoad is designed to operate locally on your device and communicate directly with your own PyLoad server.

### 1. User Credentials
- **What:** We handle your PyLoad username and password.
- **Where:** These credentials are sent *only* to the PyLoad server URL you configure (your personal server).
- **Storage:** We do **not** store your password permanently. We use it once to obtain a session cookie from your server, which is then stored locally in your browser's local storage area to maintain your login session.

### 2. server Configuration
- **What:** We store your PyLoad server's IP address, port, and path.
- **Storage:** This information is stored locally in your browser/device via the Chrome Storage API.
- **Usage:** It is used solely to construct API requests to your server.

### 3. Browsing Activity
- **What:** When you choose to download a file or page, the extension accesses the URL and title of the active tab.
- **Usage:** This information is sent to your PyLoad server to initiate the download. We do not track, collect, or transmit your browsing history to any third-party servers.

## Third-Party Access
We do not sell, trade, or otherwise transfer your identifiable information to outside parties. Your data stays between your browser and your personal server.

## Updates to This Policy
We may update this privacy policy from time to time. The updated version will be indicated by an updated "Last updated" date.

## Contact Us
If you have questions about this Privacy Policy, please contact us via the GitHub repository issue tracker:
https://github.com/kiraje/mazeload
