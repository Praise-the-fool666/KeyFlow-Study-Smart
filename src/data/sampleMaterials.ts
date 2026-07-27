import { StudySession } from '../types';

export const SAMPLE_SESSIONS: StudySession[] = [
  {
    id: 'sample-photosynthesis',
    title: 'Cellular Photosynthesis & Energy Conversion',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    lastStudiedAt: new Date().toISOString(),
    subject: 'Biology & Medicine',
    sourceType: 'sample',
    notes: {
      title: 'Cellular Photosynthesis & Energy Conversion',
      subject: 'Biology & Medicine',
      overview: 'Photosynthesis is the fundamental biological process by which autotrophic organisms convert light energy into chemical energy stored in glucose molecules. It occurs inside chloroplasts using chlorophyll pigments.',
      keyPoints: [
        'Occurs in two distinct stages: Light-Dependent Reactions (thylakoid membrane) and Calvin Cycle (stroma).',
        'Water molecules are split through photolysis to release oxygen gas as a byproduct.',
        'ATP and NADPH produced in light reactions fuel carbon fixation in the Calvin cycle.',
        'Chlorophyll pigments absorb red and blue light wavelengths while reflecting green wavelengths.',
        'Environmental factors affecting photosynthesis rate include light intensity, carbon dioxide concentration, and ambient temperature.'
      ],
      definitions: [
        {
          id: 'def-1',
          term: 'Chloroplast',
          definition: 'Double-membraned organelle in plant cells where photosynthesis occurs.',
          example: 'Plant leaf mesophyll cells contain high concentrations of chloroplasts.'
        },
        {
          id: 'def-2',
          term: 'Thylakoid',
          definition: 'Sac-like membrane structure inside chloroplasts containing chlorophyll for light absorption.',
          example: 'Thylakoids stack into structures called grana.'
        },
        {
          id: 'def-3',
          term: 'Calvin Cycle',
          definition: 'Light-independent series of chemical reactions converting CO2 into G3P/glucose.',
          example: 'Uses enzyme RuBisCO to fix inorganic carbon dioxide into organic sugar.'
        },
        {
          id: 'def-4',
          term: 'Stroma',
          definition: 'Fluid-filled space surrounding thylakoids where carbon fixation takes place.',
          example: 'Enzymes required for the Calvin Cycle float freely in the stroma.'
        }
      ],
      formulas: [
        {
          id: 'form-1',
          name: 'Chemical Equation of Photosynthesis',
          equation: '6CO₂ + 6H₂O + Light Energy → C₆H₁₂O₆ + 6O₂',
          variables: ['CO₂: Carbon Dioxide', 'H₂O: Water', 'C₆H₁₂O₆: Glucose', 'O₂: Oxygen'],
          explanation: '6 molecules of carbon dioxide and 6 water molecules in the presence of sunlight yield 1 glucose molecule and 6 oxygen gas molecules.'
        }
      ],
      keywords: ['Autotroph', 'Chlorophyll', 'Photolysis', 'RuBisCO', 'ATP', 'NADPH', 'Stomata', 'Grana'],
      entities: [
        {
          id: 'ent-1',
          name: 'Light-Dependent Reaction',
          type: 'event',
          details: 'Stage 1 taking place in thylakoids requiring sunlight to split water and form ATP/NADPH.'
        },
        {
          id: 'ent-2',
          name: 'Calvin Cycle (Stage 2)',
          type: 'event',
          details: 'Stage 2 taking place in stroma using ATP/NADPH to synthesise glucose from CO2.'
        }
      ],
      conceptDiagrams: [
        {
          id: 'cd-1',
          title: 'Two-Stage Photosynthesis Pathway',
          steps: [
            {
              stepNumber: 1,
              title: 'Light Absorption & Water Photolysis',
              description: 'Sunlight hits Chlorophyll in thylakoid membranes. H2O is split into Hydrogen ions, electrons, and O2 byproduct.'
            },
            {
              stepNumber: 2,
              title: 'Electron Transport Chain (ETC)',
              description: 'High-energy electrons generate proton gradient across membrane, generating ATP and converting NADP+ into NADPH.'
            },
            {
              stepNumber: 3,
              title: 'Carbon Fixation (Calvin Cycle)',
              description: 'In the stroma, RuBisCO enzyme fixes 3 CO2 molecules with RuBP to produce 3-PGA molecules.'
            },
            {
              stepNumber: 4,
              title: 'Glucose Synthesis',
              description: 'ATP and NADPH reduce 3-PGA into G3P sugars, which combine to build glucose and replenish RuBP.'
            }
          ]
        }
      ],
      summaryParagraph: 'Photosynthesis converts sunlight, water, and CO2 into chemical energy (glucose) and oxygen. Light reactions in thylakoids generate ATP/NADPH, while the Calvin cycle in stroma fixes carbon into sugars.'
    },
    flashcards: [
      {
        id: 'fc-1',
        front: 'Where do light-dependent reactions take place within the chloroplast?',
        back: 'In the thylakoid membranes (stacked into grana).',
        category: 'Cellular Biology',
        difficulty: 'medium',
        status: 'new'
      },
      {
        id: 'fc-2',
        front: 'What primary enzyme catalyzes carbon fixation during the Calvin Cycle?',
        back: 'RuBisCO (Ribulose-1,5-bisphosphate carboxylase-oxygenase).',
        category: 'Enzymes',
        difficulty: 'hard',
        status: 'new'
      },
      {
        id: 'fc-3',
        front: 'What gas is released as a byproduct when water is split in photosynthesis?',
        back: 'Oxygen gas (O₂).',
        category: 'Chemical Products',
        difficulty: 'easy',
        status: 'new'
      },
      {
        id: 'fc-4',
        front: 'What high-energy molecule carriers are produced in light reactions to fuel the Calvin Cycle?',
        back: 'ATP (Adenosine Triphosphate) and NADPH.',
        category: 'Energy Molecules',
        difficulty: 'medium',
        status: 'new'
      }
    ],
    quizQuestions: [
      {
        id: 'qq-1',
        type: 'multiple-choice',
        question: 'Which organelle is the site of photosynthesis in eukaryotic plant cells?',
        options: ['Mitochondrion', 'Chloroplast', 'Golgi Apparatus', 'Endoplasmic Reticulum'],
        correctAnswer: 'Chloroplast',
        explanation: 'Chloroplasts contain chlorophyll pigments and thylakoid membrane systems dedicated to light capture and carbon fixation.'
      },
      {
        id: 'qq-2',
        type: 'true-false',
        question: 'The Calvin Cycle requires direct sunlight to split CO2 molecules.',
        options: ['True', 'False'],
        correctAnswer: 'False',
        explanation: 'The Calvin Cycle is light-independent (dark reaction). It requires ATP and NADPH generated from the light reactions, but does not split CO2 directly using light.'
      },
      {
        id: 'qq-3',
        type: 'fill-blank',
        question: 'Water molecules are split in a process called __________ during the light-dependent reactions.',
        options: ['Photolysis', 'Glycolysis', 'Hydrolysis', 'Fermentation'],
        correctAnswer: 'Photolysis',
        explanation: 'Photolysis is the photo-chemical splitting of water molecules into hydrogen ions, electrons, and oxygen gas.'
      }
    ],
    recallDrills: [
      {
        id: 'rd-1',
        prompt: 'Explain the main difference between Light-Dependent Reactions and the Calvin Cycle in terms of location and outputs.',
        keyConceptsExpected: ['Thylakoid vs Stroma', 'ATP/NADPH output vs Glucose output', 'Oxygen release'],
        sampleAnswer: 'Light-dependent reactions happen in the thylakoid membranes, absorb sunlight to split water, release O2, and create ATP/NADPH. The Calvin Cycle happens in the fluid stroma, using ATP/NADPH to turn CO2 into glucose.'
      }
    ],
    tutorHistory: [
      {
        id: 'tm-1',
        sender: 'tutor',
        text: 'Welcome to KeyFlow AI Tutor! I am ready to help you understand Photosynthesis step-by-step. What concept or equation would you like simplified?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedFollowups: [
          'Can you explain the Calvin Cycle with a simple analogy?',
          'Why do leaves turn yellow or red in autumn?',
          'How does photolysis work in simple terms?'
        ]
      }
    ],
    progress: {
      cardsMastered: 1,
      totalCards: 4,
      quizBestScore: 100,
      quizAttempts: 1
    }
  },
  {
    id: 'sample-physics-newton',
    title: "Newton's Laws of Motion & Dynamics",
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    lastStudiedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    subject: 'Physics & Chemistry',
    sourceType: 'sample',
    notes: {
      title: "Newton's Laws of Motion & Dynamics",
      subject: 'Physics & Chemistry',
      overview: "Newton's three laws of motion describe the relationship between a body and the forces acting upon it, forming the cornerstone of classical mechanics.",
      keyPoints: [
        'First Law (Law of Inertia): An object remains at rest or in uniform linear motion unless acted upon by a net external force.',
        'Second Law (Law of Acceleration): Acceleration is directly proportional to net force and inversely proportional to object mass (F = ma).',
        'Third Law (Action-Reaction): For every action force, there is an equal and opposite reaction force acting on different objects.',
        'Mass is an intrinsic measure of inertia, whereas weight is the gravitational force acting on that mass (W = mg).',
        'Frictional forces resist relative motion between contacting surfaces and depend on normal force and friction coefficient.'
      ],
      definitions: [
        {
          id: 'def-n1',
          term: 'Inertia',
          definition: 'The natural resistance of any physical object to any change in its velocity or state of motion.',
          example: 'A seated passenger lurching forward when a bus brakes abruptly.'
        },
        {
          id: 'def-n2',
          term: 'Force',
          definition: 'A push or pull acting upon an object resulting from its interaction with another object, measured in Newtons (N).',
          example: 'Gravity pulling a falling ball downward with 9.8 N per kg.'
        },
        {
          id: 'def-n3',
          term: 'Normal Force (F_N)',
          definition: 'Perpendicular support force exerted by a surface on an object resting on it.',
          example: 'A table pushing upward against a book resting on top of it.'
        }
      ],
      formulas: [
        {
          id: 'form-n1',
          name: "Newton's Second Law",
          equation: 'F_net = m × a',
          variables: ['F_net: Net Force (Newtons)', 'm: Mass (kg)', 'a: Acceleration (m/s²)'],
          explanation: 'Net force applied to a body equals its mass multiplied by its acceleration.'
        },
        {
          id: 'form-n2',
          name: 'Weight Equation',
          equation: 'W = m × g',
          variables: ['W: Weight (N)', 'm: Mass (kg)', 'g: Gravitational Acceleration (9.8 m/s² on Earth)'],
          explanation: 'Weight is the downward force exerted on mass by gravity.'
        }
      ],
      keywords: ['Inertia', 'Force', 'Acceleration', 'Mass', 'Weight', 'Normal Force', 'Friction', 'Newton'],
      entities: [
        {
          id: 'ent-p1',
          name: 'Sir Isaac Newton',
          type: 'person',
          details: 'English physicist who published Philosophiae Naturalis Principia Mathematica in 1687 formulating classical mechanics.'
        }
      ],
      conceptDiagrams: [
        {
          id: 'cd-p1',
          title: 'Free Body Diagram Analysis',
          steps: [
            {
              stepNumber: 1,
              title: 'Identify Object of Interest',
              description: 'Isolate the single mass object to analyze.'
            },
            {
              stepNumber: 2,
              title: 'Draw Weight Vector (W)',
              description: 'Draw downward arrow representing gravitational force W = mg.'
            },
            {
              stepNumber: 3,
              title: 'Draw Contact Forces',
              description: 'Add Normal Force (perpendicular to surface), Friction (opposite motion), and applied tensions/pushes.'
            },
            {
              stepNumber: 4,
              title: 'Apply F_net = ma',
              description: 'Sum components along X and Y axes independently to compute acceleration.'
            }
          ]
        }
      ],
      summaryParagraph: "Newton's laws state that objects resist motion changes (Inertia), force equals mass times acceleration (F=ma), and forces always occur in equal and opposite action-reaction pairs."
    },
    flashcards: [
      {
        id: 'fc-p1',
        front: "What is Newton's First Law also known as?",
        back: 'The Law of Inertia.',
        category: 'Classical Mechanics',
        difficulty: 'easy',
        status: 'mastered'
      },
      {
        id: 'fc-p2',
        front: 'If force is doubled while mass remains constant, what happens to acceleration?',
        back: 'Acceleration doubles (because a = F / m).',
        category: 'Dynamics',
        difficulty: 'medium',
        status: 'new'
      }
    ],
    quizQuestions: [
      {
        id: 'qq-p1',
        type: 'multiple-choice',
        question: 'A 10 kg box is accelerated at 3 m/s². What net force is required?',
        options: ['13 N', '30 N', '3.3 N', '300 N'],
        correctAnswer: '30 N',
        explanation: 'Using F = m × a: F = 10 kg × 3 m/s² = 30 N.'
      }
    ],
    recallDrills: [
      {
        id: 'rd-p1',
        prompt: 'State Newton\'s Third Law and explain why action-reaction forces do NOT cancel each other out.',
        keyConceptsExpected: ['Equal & opposite forces', 'Act on DIFFERENT objects', 'Action-reaction pair'],
        sampleAnswer: 'Newton\'s Third Law states for every action force there is an equal and opposite reaction force. They don\'t cancel because they act on two different objects (e.g., Earth pulling apple down, apple pulling Earth up).'
      }
    ],
    tutorHistory: [],
    progress: {
      cardsMastered: 1,
      totalCards: 2,
      quizBestScore: 100,
      quizAttempts: 1
    }
  }
];
