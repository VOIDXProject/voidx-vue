import { onScopeDispose, shallowRef, computed } from 'vue';
import { VOIDX, type Options, type State } from '@voidx.at/client';
export { default as VOIDX } from './VOIDX.vue';

/**
 * Bind a headless client to the current Vue scope.
 * @param options Instance settings.
 * @returns {object} Reactive state and bound client actions.
 */
export function useVOIDX(options: Options) {
    const client = new VOIDX(options);
    const state = shallowRef<State>('idle');
    const proof = shallowRef<string | null>(null);

    client.on('statechange', (next, token) => {
        state.value = next;
        proof.value = token;
    });

    onScopeDispose(() => client.destroy());

    return {
        client,
        state,
        proof,
        execute: client.execute.bind(client),
        reset: client.reset.bind(client),
        loading: computed(() => ['processing', 'requesting', 'verifying'].includes(state.value)),
        error: computed(() => state.value === 'error'),
    };
}
