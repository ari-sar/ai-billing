export const bengaliToEnglishNumbers: Record<string, string> = {
    "০": "0",
    "১": "1",
    "২": "2",
    "৩": "3",
    "৪": "4",
    "৫": "5",
    "৬": "6",
    "৭": "7",
    "৮": "8",
    "৯": "9",
  };

  export function convertBengaliNumbers(text: string): string {
    let converted = "";
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      converted += bengaliToEnglishNumbers[char] || char;
    }
    return converted;
  }

  // Very simple parsing: assuming format like "চাল 5 কেজি" or "5 কেজি চাল"
  // It looks for digits to figure out the quantity.
  export function parseVoiceInput(text: string): { itemName: string; quantity: number } {
    const textWithEngNumbers = convertBengaliNumbers(text);

    // Extract numbers
    const numberMatches = textWithEngNumbers.match(/\d+(\.\d+)?/g);
    const quantity = numberMatches ? parseFloat(numberMatches[0]) : 1; // default to 1 if no number

    // Clean up text to find item name (remove numbers, specific units like kg, gram, etc for fuzzy matching)
    // We just remove the numbers, and let fuzzy sort find the best match for the remaining words
    let itemName = textWithEngNumbers.replace(/\d+(\.\d+)?/g, '').trim();

    // Remove common Bengali unit words just in case they mess up fuzzy matching
    const unitsToRemove = ["কেজি", "গ্রাম", "লিটার", "পিস", "টা", "টি"];
    unitsToRemove.forEach(unit => {
        itemName = itemName.replace(new RegExp(unit, "g"), "").trim();
    });

    return { itemName, quantity };
  }
