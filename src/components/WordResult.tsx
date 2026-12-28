export function WordResult({
  result,
}: {
  result: string;
}): React.JSX.Element | null {
  return result === "" ? null : (
    <div id="wordResult" className="fadeOut">
      {result}
    </div>
  );
}
