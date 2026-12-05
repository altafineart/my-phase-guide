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
- Fase suggestion rules live in src/lib/sugestao-fase.ts with tests in src/test (run with bun test); keep UI using that helper so rules stay in one place.
- Editing onboarding answers reuses /comecar?editar=1 and only upserts profiles; diary data is never touched. 'atualizado em' reads profiles.updated_at.
- Report summary, weekly actions, medical alerts and consultation questions live in src/lib/resumo.ts (tested); generic intro blocks are listed in GENERICOS in relatorio.ts and rendered last.
- Action-guide definitions and health reference rules live in src/lib/guias.ts; account-owned checklist, measurements and exam dates persist through RLS so History and dashboard share the same data.
- Landing quiz uses validated, versioned localStorage in src/lib/quiz.ts and only prefills first-time onboarding; never fabricate a last-period date or infer time since menopause from age.
- Checkout links use montarCheckout to preserve inbound utm_* and fbclid while adding split=1, so campaign attribution survives payment.
