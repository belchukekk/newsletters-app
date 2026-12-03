// Opens the public frontpage in a new tab, logged in as the admin's own
// e-mail — see ./preview-as-me/route.ts. A plain form (no hooks), so it works
// from both the server sidebar layout and the client Puck editor.
export function PreviewAsMeButton({ className }: { className?: string }) {
  return (
    <form action="/admin/preview-as-me" method="post" target="_blank">
      <button className={className} type="submit" title="Logger dig ind på forsiden med din egen admin-e-mail">
        Se forsiden som logget ind ↗
      </button>
    </form>
  );
}
