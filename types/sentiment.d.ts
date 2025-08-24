declare module 'sentiment' {
  interface AnalyzeResult {
    score: number;
    comparative?: number;
    tokens?: string[];
    words?: string[];
    positive?: string[];
    negative?: string[];
  }
  class Sentiment {
    analyze(text: string): AnalyzeResult;
  }
  const SentimentExport: {
    default?: typeof Sentiment;
  } & any;
  export = SentimentExport;
}
