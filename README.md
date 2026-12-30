@voidx.at/vue - The Vue 3 adapter
=================================

VOIDX is a free, open-source CAPTCHA system for protecting forms against automated
submissions. You host the widget and the verification endpoint yourself. Your server can choose
between proof of work and interactive challenges for each form.

The Vue component synchronises the token with `v-model`. The `useVOIDX` composable provides a
headless alternative for applications that supply their own interface.

- Read more at [voidx.at](https://voidx.at)
- Check out our [demo](https://voidx.at/playground)

## Libraries

The [VOIDXProject organisation](https://github.com/VOIDXProject) hosts all official packages of the
VOIDX project.

- [Specification](https://github.com/VOIDXProject/voidx-specification)
- [Integration Examples](https://github.com/VOIDXProject/voidx-examples)

### Frontend

- JavaScript Core: [@voidx.at/client](https://github.com/VOIDXProject/voidx-client)
- Lit: [@voidx.at/lit](https://github.com/VOIDXProject/voidx-lit)
- React: [@voidx.at/react](https://github.com/VOIDXProject/voidx-react)
- Vue 3: [@voidx.at/vue](https://github.com/VOIDXProject/voidx-vue) — **← You're here**
- Web Component: [@voidx.at/webc](https://github.com/VOIDXProject/voidx-webc)

### Backend

- TypeScript: [@voidx.at/server](https://github.com/VOIDXProject/voidx-server)
    - Adonis: [@voidx.at/adonis](https://github.com/VOIDXProject/voidx-adonis)
- PHP: [voidx.at/server](https://github.com/VOIDXProject/voidx-php)
    - Laravel: [voidx.at/laravel](https://github.com/VOIDXProject/voidx-laravel)
    - OctoberCMS: [RatMD.VoidX](https://github.com/VOIDXProject/voidx-octobercms)
    - WordPress: [voidx](https://github.com/VOIDXProject/voidx-wordpress)
- Python: [voidx-server](https://github.com/VOIDXProject/voidx-python)
    - Django: [django-voidx](https://github.com/VOIDXProject/voidx-django)
    - Django CMS: [djangocms-voidx](https://github.com/VOIDXProject/voidx-djangocms)
    - Wagtail: [wagtail-voidx](https://github.com/VOIDXProject/voidx-wagtail)
- Rust: [voidx-server](https://github.com/VOIDXProject/voidx-rust)

## Requirements

- **Usage** — Vue 3.5 or later in the Vue 3 series, `@voidx.at/client` 0.1.x, HTTPS or localhost and a same-origin verification endpoint.
- **Development** — Node.js 22.12 or later and npm. Check out the client alongside this package as `../client`.

## Installation

Build the client first, then the adapter. Run these commands from the adapter directory.

```sh
npm --prefix ../client ci
npm --prefix ../client run build
npm ci
npm run build
```

In your application, install the two local packages and the required framework peers.

```sh
npm install /path/to/voidx/_frontend/client /path/to/voidx/_frontend/vue vue
```

## Usage

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { VOIDX } from '@voidx.at/vue';
import '@voidx.at/vue/style.css';

const proof = ref<string | null>(null);
</script>

<template>
    <form action="/contact" method="post">
        <VOIDX v-model="proof" endpoint="/void/challenge" action="contact"
            trigger="click" appearance="checkbox" />
        <button type="submit" :disabled="!proof">Send</button>
    </form>
</template>
```

Use `@ready`, `@statechange`, `@error`, `@expired` and `@verified` for lifecycle events.
A template ref exposes the controls described below. Assign `null` to clear an existing proof.

For headless use, call `useVOIDX(options)` in setup. It returns the client, reactive state,
proof, loading and error indicators, plus `execute()` and `reset()`. Supply a `respond` callback
for interactive tasks and include the proof in your submission.

### Form integration

The server must check the `void` token and `void_website` honeypot for the expected action.
A ready token still requires server verification. With `trigger="manual"`, await `execute()`
before submitting. Call `reset()` to start again or `markVerified()` after server acceptance.

Choose `widget`, `compact`, `checkbox`, `inline` or `invisible` for the appearance.
Use `locale` for English or German and `theme` for automatic, light or dark mode.

### Optional Rust module

Serve the client's `dist/voidx.wasm` and `dist/NOTICE.md` on your origin. Enable Argon2id on
the server and explicitly opt in on the client using the following settings.

`:wasm="true" wasm-url="/assets/voidx.wasm"`

## Documentation

See the [VOIDX documentation](https://voidx.at/docs) for configuration and server verification.

## Testing

Run these commands after installing the dependencies and building the client.
The Vitest suite exercises the built adapter in a simulated browser environment.

```sh
npm run typecheck
npm test
```

## Copyright & License

VOIDX and all official packages are completely free to use and will never be paid software.

Published under the [MIT License](./LICENSE.md).

Copyright © 2021 - 2026 Sam <sam@rat.md> (https://rat.md)

_rat.md is an OpenSource initiative by pytesNET._
