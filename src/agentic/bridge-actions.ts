// Expose only anonymous, public synthetic fixture reads to a peer. No preview,
// selection, personal details, credential or write action is exposed to another site.
import {registerReadActions} from './site-actions';
export function registerActions(registry:Parameters<typeof registerReadActions>[0]) {
  registerReadActions({register(definition){return registry.register({...definition,availability:'bridge',callerOrigins:['*']});}});
}
