export function FoundWords({
  foundWords,
}: {
  foundWords: string[];
}): React.JSX.Element {
  return (
    <div id="foundWords">
      {foundWords.map((word) => (
        <div key={word}>{word}</div>
      ))}
    </div>
  );
}

export function AllWords({
  foundWords,
  allWords,
}: {
  foundWords: string[];
  allWords: string[];
}): React.JSX.Element {
  // The words that the user found
  // And all of the words that the user didn't find
  const unfoundWords = allWords.filter((word) => !foundWords.includes(word));

  const foundWordDivs = foundWords.map((word) => <div key={word}>{word}</div>);

  const unfoundWordDivs = unfoundWords.map((word) => (
    <div className="computerWord" key={word}>
      {word}
    </div>
  ));

  return (
    <div id="foundWords">
      {foundWordDivs}
      {unfoundWordDivs}
    </div>
  );
}
