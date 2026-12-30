import { onScopeDispose, shallowRef, computed } from 'vue';
import { VOIDX, type Options, type State } from '@voidx.at/client';
export { default as VOIDX } from './VOIDX.vue';

/** Bind a headless client to the current Vue scope.
 * @param options Instance settings.
 * @returns Reactive state and bound client actions.
 */
export function useVOIDX(options: Options) {
    const client = new VOIDX(options);
    const state = shallowRef<State>('idle');
    const proof = shallowRef<string | null>(null);

    /** Mirror completed state transitions. */
    client.on('statechange', (next, token) => {
        state.value = next;
        proof.value = token;
    });

    /** Stop outstanding work on component disposal. */
    onScopeDispose(() => client.destroy());

    return {
        client,
        state,
        proof,
        execute: client.execute.bind(client),
        reset: client.reset.bind(client),
        /** Indicate ongoing network or worker activity. */
        loading: computed(() => ['processing', 'requesting', 'verifying'].includes(state.value)),
        /** Report recoverable errors. */
        error: computed(() => state.value === 'error'),
    };
}
