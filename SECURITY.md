# Security Policy

The Mathventure team and community take the security of our application seriously. We appreciate your efforts to responsibly disclose your findings, and will make every effort to acknowledge your contributions.

## Supported Versions

We are currently in active development. Security patches will be applied to the most recent version available in the main branch.

| Version | Supported          |
| ------- | ------------------ |
| 1.x.x   | :white_check_mark: |

## Reporting a Vulnerability

To report a security vulnerability, please use the GitHub Security Advisory "Report a Vulnerability" feature.

**Please do not report security vulnerabilities through public GitHub issues, discussions, or pull requests.**

When reporting a vulnerability, please provide the following information:

- A clear description of the vulnerability and its potential impact.
- Detailed steps to reproduce the vulnerability, including any specific configurations or prerequisites.
- Any proof-of-concept code, screenshots, or logs that can help us understand the issue.

We will do our best to respond to your report within 48 hours. We will keep you informed of our progress as we investigate and address the vulnerability.

## Security Protocols

- **Dependencies**: We use modern tooling to scan our dependencies for known vulnerabilities and update them regularly.
- **Code Reviews**: All code changes are reviewed for potential security issues before being merged.
- **Data Handling**: The application is designed to handle minimal user data. Progress is stored in the browser's `localStorage` and is not transmitted to a central server in this version.
- **Authentication**: When Firebase is integrated, authentication will be handled by Firebase Authentication, which provides a secure and robust identity solution.

Thank you for helping keep Mathventure secure.
