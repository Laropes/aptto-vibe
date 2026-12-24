<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Netlify production uses vite.netlify.config.ts and scripts/build-netlify.mjs with Nitro's netlify preset; keep vite.config.ts for Lovable preview to avoid coupling external deployment to editor plugins.
- Netlify builds materialize original asset pointer URLs into dist without rewriting references; never change Cloud data or permissions for deployment without the owner's approval.
- Netlify production inlines only the public Cloud URL and publishable key into generated server code, because file-based Netlify variables do not reach Functions; never inline private keys.
