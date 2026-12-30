import { afterEach, expect, test, vi } from 'vitest';
import { createApp, h, nextTick, ref } from 'vue';
import { VOIDX, useVOIDX } from '../src/index.ts';

const proof = 'a'.repeat(64);
const options = { endpoint: '/check', trigger: 'manual', name: 'verification' };

/**
 * Clear globals and the form after each example.
 * @returns {void}
 */
afterEach(() => {
    document.body.replaceChildren();
    vi.unstubAllGlobals();
});

/**
 * Simulate a challenge and a successful server response.
 * @returns {HTMLFormElement} Form containing the widget.
 */
function fixture() {
    vi.stubGlobal(
        'fetch',
        vi
            .fn()
            .mockResolvedValueOnce(
                Response.json({ id: 'id', type: 'javascript', ttl: 60, params: { nonce: 'test' } }),
            )
            .mockResolvedValueOnce(Response.json({ token: proof, ttl: 60 })),
    );
    const form = document.createElement('form');
    document.body.append(form);
    return form;
}

/**
 * Verify v-model, event delivery and parent-driven resets.
 * @returns {Promise<void>}
 */
test('synchronises the server token with the form', async () => {
    const form = fixture();
    const refWidget = ref();
    const token = ref(null);
    const ready = vi.fn();
    const app = createApp({
        render: () =>
            h(VOIDX, {
                ...options,
                ref: refWidget,
                modelValue: token.value,
                onReady: ready,
                'onUpdate:modelValue': (value) => {
                    token.value = value;
                },
            }),
    });
    app.mount(form);

    expect(await refWidget.value.execute()).toBe(proof);

    await nextTick();

    expect(token.value).toBe(proof);
    expect(ready).toHaveBeenCalledWith(proof);
    expect(new FormData(form).get('verification')).toBe(proof);

    token.value = null;
    await nextTick();

    expect(new FormData(form).get('verification')).toBe('');
    app.unmount();
    expect(form.childElementCount).toBe(0);
});

/**
 * Mirror headless client state and release resources on disposal.
 * @returns {Promise<void>}
 */
test('supports the composable', async () => {
    const form = fixture();
    let api;
    const app = createApp({
        setup() {
            api = useVOIDX(options);
            return () => null;
        },
    });
    app.mount(form);
    
    await api.execute();
    expect(api.proof.value).toBe(proof);
    api.reset();
    expect(api.proof.value).toBeNull();
    app.unmount();
});
