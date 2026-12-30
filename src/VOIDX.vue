<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { VOIDX, type Options, type State } from '@voidx.at/client';

const props = defineProps<Options>();
const model = defineModel<string | null>({ default: null });
const emit = defineEmits<{
    statechange: [State];
    ready: [string];
    expired: [];
    error: [];
    verified: [];
}>();
const host = ref<HTMLElement>();
let client: VOIDX | undefined;

/** Recreate the widget when its settings change. */
function bind() {
    if (!host.value) {
        return;
    }

    client?.destroy();
    client = new VOIDX({ ...props });
    /** Reflect only server-issued tokens in v-model. */
    client.on('statechange', (state, proof) => {
        model.value = proof;
        emit('statechange', state);
        if (state === 'ready' && proof) {
            emit('ready', proof);
        } else if (state === 'error') {
            emit('error');
        } else if (state === 'expired') {
            emit('expired');
        } else if (state === 'verified') {
            emit('verified');
        }
    });
    client.mount(host.value);
}

/** Track configuration without treating model updates as new options. */
watch(
    () => [
        props.endpoint,
        props.action,
        props.trigger,
        props.theme,
        props.name,
        props.locale,
        props.workerUrl,
        props.wasm,
        props.wasmUrl,
        props.behaviour,
        props.timeout,
        props.maxBits,
        props.maxMemoryKiB,
        props.maxPasses,
        props.maxIterations,
        props.appearance,
        props.headers,
        props.respond,
    ],
    bind,
);
/** Clear the server proof when the parent resets v-model. */
watch(model, (value) => {
    if (value === null && client?.proof) {
        client.reset();
    }
});
onMounted(bind);
/** Clean up worker and event resources. */
onBeforeUnmount(() => client?.destroy());

defineExpose({
    /** Execute the current challenge.
     * @returns A proof when mounted.
     */
    execute: () => client?.execute(),
    /** Reset the current challenge. */
    reset: () => client?.reset(),
    /** Reflect successful form redemption. */
    markVerified: () => client?.markVerified(),
});
</script>
<template><div ref="host"></div></template>
