/* kl-guard.js: loads BEFORE streams.js so "My spelling test" (spell-list.js) sees keys first.
   streams.js has a window-capture key handler (Space starts the subject, arrows / 1-3 switch it); while the list layer is open
   those keys must not reach it. spell-list.js sets window.__klKey; this one listener hands every keydown to it. */
addEventListener('keydown',e=>{const f=window.__klKey;if(f)try{f(e)}catch(err){console.warn('[kl-guard]',err)}},true);
