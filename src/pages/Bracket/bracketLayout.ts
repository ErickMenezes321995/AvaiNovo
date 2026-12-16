export interface BracketLayoutOptions {
  cardWidth?: number;
  cardHeight?: number;
  columnGap?: number;
  boardPadding?: number;
  contentTop?: number;
  rowGap?: number;
  extraTailWidth?: number;
}

export const phaseNameForRoundCount = (roundsUntilFinal: number) => {
  const names: Record<number, string> = {
    1: "Final",
    2: "Semifinal",
    3: "Quartas de final",
    4: "Oitavas de final",
    5: "16 avos de final",
    6: "32 avos de final",
    7: "64 avos de final",
  };
  return names[roundsUntilFinal] || "Fase eliminatória";
};

export const getPhaseNames = (participantCount: number, stageCount: number) => {
  const isPowerOfTwo = participantCount > 0 && Number.isInteger(Math.log2(participantCount));
  const hasPreliminaryStage = participantCount > 2 && !isPowerOfTwo;
  const names: string[] = [];

  if (hasPreliminaryStage && stageCount > 0) names.push("Fase inicial");

  const eliminatoryStages = stageCount - names.length;
  for (let index = 0; index < eliminatoryStages; index += 1) {
    names.push(phaseNameForRoundCount(eliminatoryStages - index));
  }

  return names;
};

export const calculateBracketGeometry = (
  roundMatchCounts: number[],
  options: BracketLayoutOptions = {}
) => {
  const cardWidth = options.cardWidth ?? 264;
  const cardHeight = options.cardHeight ?? 142;
  const columnGap = options.columnGap ?? 64;
  const boardPadding = options.boardPadding ?? 20;
  const contentTop = options.contentTop ?? 68;
  const rowGap = options.rowGap ?? 30;
  const rowStride = cardHeight + rowGap;
  const stageCount = Math.max(1, roundMatchCounts.length);
  const boardSlots = Math.max(
    Math.pow(2, stageCount - 1),
    ...roundMatchCounts.map((matchCount, roundIndex) => matchCount * Math.pow(2, roundIndex)),
    1
  );
  const boardHeight = contentTop + cardHeight + (boardSlots - 1) * rowStride + 28;
  const boardWidth = boardPadding * 2 + roundMatchCounts.length * cardWidth +
    Math.max(0, roundMatchCounts.length - 1) * columnGap + (options.extraTailWidth ?? 0);

  const columnLeft = (index: number) => boardPadding + index * (cardWidth + columnGap);
  const matchCenter = (roundIndex: number, matchIndex: number) =>
    contentTop + cardHeight / 2 +
    ((Math.pow(2, roundIndex) - 1) * rowStride) / 2 +
    matchIndex * rowStride * Math.pow(2, roundIndex);

  const connectorPaths: string[] = [];
  roundMatchCounts.slice(1).forEach((nextRoundMatchCount, nextRoundOffset) => {
    const nextRoundIndex = nextRoundOffset + 1;
    const previousRoundMatchCount = roundMatchCounts[nextRoundIndex - 1];

    for (let nextMatchIndex = 0; nextMatchIndex < nextRoundMatchCount; nextMatchIndex += 1) {
      const firstSourceIndex = nextMatchIndex * 2;
      const sourceIndexes = [firstSourceIndex, firstSourceIndex + 1].filter(
        (sourceIndex) => sourceIndex < previousRoundMatchCount
      );
      if (sourceIndexes.length === 0) continue;

      const startX = columnLeft(nextRoundIndex - 1) + cardWidth;
      const branchX = startX + columnGap / 2;
      const endX = columnLeft(nextRoundIndex);
      const targetY = matchCenter(nextRoundIndex, nextMatchIndex);
      const sourceCenters = sourceIndexes.map((sourceIndex) =>
        matchCenter(nextRoundIndex - 1, sourceIndex)
      );
      const pathParts = sourceCenters.map((sourceY) => "M " + startX + " " + sourceY + " H " + branchX);
      if (sourceCenters.length === 2) {
        pathParts.push("M " + branchX + " " + sourceCenters[0] + " V " + sourceCenters[1]);
      }
      pathParts.push("M " + branchX + " " + targetY + " H " + endX);
      connectorPaths.push(pathParts.join(" "));
    }
  });

  return { cardWidth, cardHeight, columnGap, boardPadding, contentTop, rowStride, boardHeight, boardWidth, columnLeft, matchCenter, connectorPaths };
};
