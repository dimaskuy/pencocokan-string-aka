import { TEMPLATES } from "../templates.js";

// NAIVE STRING MATCHING (ITERATIF & REKURSIF)
export function countMatchesIterative(text, pattern) {
    const n = text.length;
    const m = pattern.length;
    if (m === 0 || m > n) return 0;

    let count = 0;
    for (let i = 0; i <= n - m; i++) {
        let j = 0;
        while (j < m && text[i + j] === pattern[j]) {
            j++;
        }
        if (j === m) {
            count++;
        }
    }
    return count;
}

export function countMatchesRecursive(text, pattern, i = 0) {
    const n = text.length;
    const m = pattern.length;
    if (m === 0 || i > n - m) return 0;

    let j = 0;
    while (j < m && text[i + j] === pattern[j]) {
        j++;
    }
    const match = j === m ? 1 : 0;
    return match + countMatchesRecursive(text, pattern, i + 1);
}

export function runBatchIterative(posts, pattern) {
    let total = 0;
    for (let k = 0; k < posts.length; k++) {
        total += countMatchesIterative(posts[k], pattern);
    }
    return total;
}

export function runBatchRecursive(posts, pattern) {
    let total = 0;
    for (let k = 0; k < posts.length; k++) {
        total += countMatchesRecursive(posts[k], pattern, 0);
    }
    return total;
}

export function generateDummyDataset(totalN, keyword, scenario) {
  const posts = new Array(totalN);
  const targetLen = 140;

  for (let i = 0; i < totalN; i++) {
    if (scenario === "best") {
      const firstChar = keyword.length > 0 ? keyword[0] : "#";
      const filler = firstChar === "z" ? "x" : "z";
      posts[i] = filler.repeat(targetLen);
    } else if (scenario === "worst") {
      const repeatChar = keyword.length > 0 ? keyword[0] : "a";
      posts[i] = repeatChar.repeat(targetLen);
    } else {
      // let base = TEMPLATES[i % TEMPLATES.length] + ` [ID:${i + 1}]`;
      const randomTemplate = TEMPLATES[Math.floor(Math.random() * TEMPLATES.length)];
      let base = randomTemplate + ` [ID:${i + 1}]`;
      if (keyword.length > 0 && Math.random() < 0.45) {
        base += ` Topik bahasan: ${keyword}.`;
      }
      while (base.length < targetLen) {
        base += " update aktivitas harian.";
      }
      posts[i] = base.slice(0, targetLen);
    }
  }
  return posts;
}