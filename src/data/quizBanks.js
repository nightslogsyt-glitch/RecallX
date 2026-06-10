export const quizData = {
  carbon: [
    {
      q: "Why is carbon tetravalent but rarely forms C4+ or C4- ions?",
      expected: "Carbon has 4 valence electrons. Losing 4 (C4+) requires immense energy. Gaining 4 (C4-) makes it unstable due to a 6-proton nucleus holding 10 electrons. It shares electrons instead.",
      failureReason: "Students usually mention sharing but forget to explain WHY ionic bonds fail (energy requirements and nuclear stability).",
      keywords: ["energy", "unstable", "nucleus", "proton", "share", "covalent"],
      conceptTag: "Atomic Stability & Ionization Energy"
    },
    {
      q: "Diamond and graphite are both pure carbon. Why does graphite conduct electricity while diamond does not?",
      expected: "In diamond, all 4 valence electrons are bonded in a rigid 3D lattice. In graphite, each carbon bonds to 3 others in layers, leaving 1 delocalized electron free to move and conduct.",
      failureReason: "Missing the 'delocalized/free electron' concept specific to the layer structure.",
      keywords: ["delocalized", "free", "layer", "move", "electron"],
      conceptTag: "Allotropes & Molecular Structure"
    },
    {
      q: "Why do carbon compounds generally have very low melting and boiling points?",
      expected: "They are formed by covalent bonds, which create strong intramolecular forces but weak intermolecular forces. It takes little energy to break them apart.",
      failureReason: "Confusing intramolecular forces (bonds inside the molecule) with intermolecular forces (forces between molecules).",
      keywords: ["weak", "intermolecular", "covalent", "energy", "between"],
      conceptTag: "Intermolecular Forces"
    },
    {
      q: "Explain how 'catenation' allows carbon to form millions of compounds.",
      expected: "Carbon has the unique ability to form strong, stable covalent bonds with other carbon atoms, creating long chains, branches, and rings.",
      failureReason: "Failing to mention that the C-C bond is exceptionally strong and stable compared to other elements like Silicon.",
      keywords: ["strong", "stable", "chain", "bond", "branch", "ring"],
      conceptTag: "Catenation & Bond Strength"
    },
    {
      q: "Differentiate between the reactivity of saturated and unsaturated hydrocarbons.",
      expected: "Unsaturated hydrocarbons (double/triple bonds) are more reactive because the pi bonds are weaker and easier to break for addition reactions. Saturated hydrocarbons are generally unreactive.",
      failureReason: "Just defining them instead of explaining the chemical reason (pi bond strength) for the reactivity difference.",
      keywords: ["double", "triple", "pi", "weak", "addition", "reactive"],
      conceptTag: "Hydrocarbon Reactivity & Pi Bonds"
    }
  ],
  algebra: [
    {
      q: "What is the fundamental difference between an expression and an equation?",
      expected: "An expression is a mathematical phrase containing numbers, variables, and operators. An equation contains an equals sign (=) showing that two expressions are equivalent.",
      failureReason: "Missing the core concept of equivalence (=).",
      keywords: ["equals", "equivalent", "=", "phrase", "statement"],
      conceptTag: "Algebraic Fundamentals"
    },
    {
      q: "Why can you not divide by zero in an algebraic equation?",
      expected: "Division by zero is undefined because it contradicts the definition of division. If a/0 = b, then b * 0 must equal a. But b * 0 is always 0. So unless a is 0, it's impossible. If a is 0, it's ambiguous.",
      failureReason: "Saying 'it's infinity' or 'calculator says error' instead of explaining the logical contradiction.",
      keywords: ["undefined", "contradict", "multiply", "impossible"],
      conceptTag: "Undefined Operations"
    },
    {
      q: "Explain the geometric meaning of the roots (x-intercepts) of a quadratic function.",
      expected: "The roots are the exact x-values where the parabola crosses the x-axis, meaning the y-value (output of the function) is exactly zero.",
      failureReason: "Solving the algebra mechanically without understanding the visual/geometric coordinate plane connection.",
      keywords: ["cross", "x-axis", "y-value", "zero", "parabola"],
      conceptTag: "Geometric Functions"
    },
    {
      q: "When solving inequalities, why must you flip the inequality sign when dividing by a negative number?",
      expected: "Negative numbers reverse the order on the number line. If 5 > 3, multiplying by -1 reflects them across zero, making -5 < -3.",
      failureReason: "Memorizing the rule without understanding the number line reflection.",
      keywords: ["reverse", "order", "number", "reflect", "zero"],
      conceptTag: "Inequality Rules"
    },
    {
      q: "What does it mean if a system of linear equations has 'no solution' geometrically?",
      expected: "Geometrically, it means the two lines are perfectly parallel and will never intersect, meaning there is no coordinate point that satisfies both equations simultaneously.",
      failureReason: "Explaining it algebraically (0 = 5) instead of geometrically (parallel lines).",
      keywords: ["parallel", "never", "intersect", "lines", "point"],
      conceptTag: "Systems of Equations"
    }
  ],
  biology: [
    {
      q: "Why is ATP considered the universal energy currency of the cell?",
      expected: "ATP stores easily accessible energy in the high-energy bonds between its phosphate groups. When a phosphate is broken off, the energy released can power cellular work instantly.",
      failureReason: "Saying 'it is energy' instead of explaining it is a transfer/storage molecule with high-energy phosphate bonds.",
      keywords: ["phosphate", "bond", "release", "store", "accessible"],
      conceptTag: "Cellular Energy & ATP"
    },
    {
      q: "What is the evolutionary advantage of crossing over during meiosis?",
      expected: "Crossing over creates genetic recombination (new combinations of alleles) in gametes. This genetic diversity ensures a population has a higher chance of surviving environmental changes.",
      failureReason: "Failing to connect genetic diversity directly to survival/evolutionary advantage.",
      keywords: ["diversity", "recombination", "survive", "allele", "variation"],
      conceptTag: "Genetics & Evolution"
    },
    {
      q: "Explain how enzymes speed up chemical reactions without being consumed.",
      expected: "Enzymes act as catalysts that lower the activation energy required for a reaction to proceed by binding to specific substrates. Because they aren't part of the final product, they detach and can be reused.",
      failureReason: "Using the word 'catalyst' without explaining the mechanism (lowering activation energy).",
      keywords: ["activation", "lower", "catalyst", "substrate", "reuse"],
      conceptTag: "Enzymatic Activity"
    },
    {
      q: "If a cell is placed in a hypertonic solution, what happens to the water inside it and why?",
      expected: "Water will move out of the cell via osmosis to balance the higher solute concentration outside the cell, causing the cell to shrink or shrivel.",
      failureReason: "Confusing hypertonic with hypotonic, or failing to mention osmosis/solute concentration gradients.",
      keywords: ["out", "osmosis", "shrink", "shrivel", "concentration", "solute"],
      conceptTag: "Osmosis & Cell Membrane"
    },
    {
      q: "What is the primary difference between how viruses and bacteria reproduce?",
      expected: "Bacteria are living cells that reproduce independently through binary fission. Viruses are non-living agents that must hijack a host cell's machinery to replicate their genetic material.",
      failureReason: "Saying viruses are living, or not mentioning the requirement of a host cell's machinery.",
      keywords: ["binary fission", "host", "machinery", "hijack", "living", "non-living"],
      conceptTag: "Pathogen Reproduction"
    }
  ]
};
