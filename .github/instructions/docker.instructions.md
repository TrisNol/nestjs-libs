---
applyTo: '**/Dockerfile*'
description: Guidelines for Dockerfiles
---

- Always use a specific version tag for the base image instead of `latest`.
- Never use ´root` as the user in the Dockerfile; always create and use a non-root user.
- Minimize the number of layers in the Dockerfile to reduce image size.
- Always clean up temporary files and package manager caches to keep the image size small.
- Use multi-stage builds to separate build-time and runtime dependencies, further reducing the final image size.