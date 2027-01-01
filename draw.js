'use strict';

const { QrCode } = qrcodegen;
const ink = '#191716';

// Each stamp occupies a unit square. Paths use a 100-unit sketchbook grid.
const motifs = {
  cat: [
    'M11 50Q8 30 13 11Q18 7 34 26Q50 22 65 26Q85 5 88 12Q93 32 88 51C104 103 0 102 11 50Z',
    'M15 59 3 56M15 66 4 70M85 58 97 54M85 66 97 69M49 59Q46 69 40 63M49 59Q54 69 59 62M45 56Q50 54 54 56L49 60Z',
    'M33 48v3M66 47v3M43 25l2 8M54 24l-1 8'
  ],
  sleepy: [
    'M11 50 10 13Q12 7 34 27Q49 24 66 26L86 10Q92 9 88 51C104 103 0 103 11 50Z',
    'M14 59 3 55M15 68 4 70M85 57 97 54M85 64 97 68M49 60Q45 69 39 62M49 60Q54 69 60 62M46 57h6M26 48Q32 58 39 48M60 48Q67 58 74 48'
  ],
  fish: ['M26 49Q56 5 95 50Q62 93 26 53L5 76 7 25Z M67 33Q55 52 68 67M78 46v2M39 41l5 11m5-15 5 11'],
  heart: ['M50 86C-38 34 32-10 50 34C75-10 133 32 50 86Z'],
  star: ['M52 6Q56 44 93 48Q57 55 50 95Q43 55 7 51Q45 43 52 6Z'],
  paw: ['M20 75C18 63 33 43 48 43C65 41 91 71 77 82Q70 89 55 83Q48 79 35 84Q21 87 20 75Z M10 33C17 24 33 45 23 51C14 56 3 39 10 33Z M30 13C41 7 50 29 39 32C30 35 24 17 30 13Z M58 11C70 9 70 31 59 31C49 29 50 12 58 11Z M83 30C96 32 88 54 77 49C68 45 75 29 83 30Z'],
  tail: ['M6 80C75 96 109 16 66 13C32 9 26 63 55 52Q70 46 62 35'],
  box: [
    'M14 50 20 90Q49 94 81 89L87 51M14 51 5 65 41 68 50 52 59 68 96 62 87 51Z',
    'M21 49Q16 38 21 10L40 21Q51 18 59 21L78 8Q84 30 79 49M34 34v2M65 33v2M47 39q3 5 7 0M38 76l4 7m3-7 4 7'
  ],
  pounce: [
    'M23 66C4 63 4 31 10 14L23 24Q31 21 42 23L53 11 56 31Q80 26 83 53C103 38 82 14 92 13Q107 55 83 65Q89 81 82 83H68M21 62Q6 86 20 88L39 73Q29 97 44 92L60 70',
    'M20 40v1M41 39v1M27 49q4 5 8 0M63 34l3 9M72 37l2 6M11 46 3 45M49 46l12-3'
  ],
  wink: [
    'M10 52Q8 37 14 9L36 26Q50 23 63 27L87 9Q91 29 88 49C105 104-4 99 10 52Z',
    'M27 45l11 5-11 5M69 48v3M40 59Q50 65 59 58Q52 84 40 59M15 57 3 53m13 10L6 67m78-10 12-4m-13 10 10 4'
  ],
  sit: [
    'M25 46Q10 35 19 6L32 16Q43 13 53 17L67 6Q77 41 56 46C73 64 59 74 77 76C99 77 76 49 91 51C105 77 86 95 65 87Q41 95 18 87Q9 68 25 46Z',
    'M25 46Q39 53 56 46M29 29v1M53 29v1M38 36q3 4 7 0M32 66l-1 21M47 65l2 22'
  ],
  loaf: [
    'M9 70Q4 58 12 44L10 19 28 31Q37 28 44 31L60 19 59 39C84 37 95 55 90 75Q86 84 50 81L21 82Q8 81 9 70Z',
    'M18 48q4 6 9 0M41 48q4 6 8-1M31 55q3 4 7 0M16 64Q37 74 54 60M63 41l3 9m7-6 3 7M82 78Q55 72 52 81'
  ],
  stretch: [
    'M7 71 5 44 20 53 31 50 45 38 43 56Q48 57 58 31C69 12 90 26 88 47L92 79Q90 86 80 81L72 58Q62 76 43 79L39 87 14 88Q9 87 18 80Q9 80 7 71Z',
    'M81 27C86 19 99 6 86 6Q78 6 75 14M14 65l6 1m9-2 5-1M24 71h1M49 68l6-5'
  ],
  curl: [
    'M20 40Q39 4 72 23C105 41 96 86 57 89Q23 92 13 76Q5 63 12 50L9 25 24 38 39 36 55 25 54 53Q53 77 17 74',
    'M17 54q5 6 10 0m8-1q5 6 10 0M29 61h3M70 40C101 77 28 91 28 75Q67 76 60 53'
  ],
  wave: [
    'M28 49Q13 38 21 8L37 18 52 17 68 6Q76 28 66 42L77 33C71 17 93 16 92 32Q91 52 68 62L72 87Q47 94 22 86L24 57C7 77 2 59 14 54Z',
    'M30 32v2m24-3v2M38 38q4 8 9 0M32 49q10 5 22-1M39 68l4 13m7-14-1 12'
  ],
  peek: [
    'M4 59 96 58M14 56Q8 45 16 15L35 30Q48 25 63 30L84 14Q92 41 85 57',
    'M25 58C18 86 38 85 37 59M61 59C60 88 82 82 75 59M28 42v4m40-5v4M45 50h6M8 46l12 3m60 0 13-5'
  ],
  back: [
    'M32 43Q17 37 20 9L36 19Q46 16 55 18L72 6Q79 33 61 43Q80 61 71 78Q47 87 20 80Q12 64 32 43Z',
    'M34 43Q47 48 60 43M38 19l1 9m12-11v11M26 54l9 3m-14 8 12 1M62 55l7-3M53 72Q66 98 83 82Q94 70 89 56'
  ],
  mug: [
    'M12 47Q42 51 74 46L70 79C67 94 20 95 17 80ZM74 54C103 40 101 78 73 75',
    'M20 46Q13 32 21 9L36 20 50 19 66 9Q74 28 65 45M32 31v2m21-2v2M40 39h4M31 64Q32 54 43 63C59 51 62 67 43 76Z'
  ],
  flying: [
    'M9 48 6 20 23 31 35 29 49 16 50 34Q66 28 78 40Q103 31 90 49L81 53Q99 72 79 68L65 60 42 69Q26 99 22 75Q0 82 9 70L18 59Z',
    'M74 38Q62 16 78 12Q89 10 83 21M19 44v2M37 41v2M25 51l4-1M56 37l6 8'
  ],
  pawsUp: [
    'M30 65Q12 63 13 45Q14 28 24 40L31 47 27 22 42 31 56 30 72 17 69 44C82 23 94 39 82 55L71 63 77 88Q49 95 22 87Z',
    'M39 44v2M58 42v2M45 51Q49 60 54 50ZM39 72l4 10M55 72l-2 9M5 19l9 7m67-7 6-9'
  ],
  blanket: [
    'M10 81Q10 40 25 37L24 15 40 24 56 22 73 11 75 42Q90 48 91 80Q59 88 10 81Z',
    'M20 43Q45 63 79 45M32 36q4 5 9-1m14 0q4 5 9-1M45 42h3M22 67l7-6 9 11 11-9 9 10 12-13 8 7'
  ],
  shades: [
    'M11 51 9 15 33 27 64 26 88 10 86 49C101 97 1 99 11 51Z',
    'M8 42Q29 38 45 43Q42 69 20 55L16 42M45 43h9Q59 68 79 54L84 39 54 43M38 66q12 6 20-2M24 43l6 11m3-12 4 9M62 43l6 11m2-12 5 8'
  ],
  fishHug: [
    'M18 56Q8 43 17 12L34 26Q49 23 60 26L79 11Q90 35 79 52M25 66Q47 36 91 62Q67 91 28 72L7 85 8 52Z',
    'M29 37v2m36-2v2M43 45q4 5 8-1M75 60v1M33 57q-6 18 8 10l2-10M53 54q-2 20 10 10l1-10M27 78l-2 10 51-1-4-10'
  ],
  belly: [
    'M25 43Q8 28 20 9L36 17 51 16 68 7Q77 24 61 40C92 48 81 86 63 85Q57 100 48 85L33 83Q11 93 19 74Q8 60 25 43Z',
    'M30 29v2m21-3v2M37 35l6 1M24 50q23 7 5 15M65 47Q44 56 63 62M43 72h3M71 81Q94 83 91 59'
  ],
  scarf: [
    'M21 50Q6 41 13 11L33 23 52 21 72 9Q84 36 68 47L72 58Q44 70 17 61Z',
    'M21 50Q52 57 68 47M25 34h5m24-2h5M37 41q4 6 9-1M27 65 21 87 69 86 65 62M65 60Q84 56 91 68L86 78Q79 70 66 70M34 53v9m15-10 1 9'
  ],
  typing: [
    'M21 47Q11 33 20 10L36 20 52 19 70 8Q80 27 70 45M9 45 80 44 74 77 15 78Z M14 78 5 86 93 85 75 77',
    'M32 31v2m25-3v2M40 38h6M39 60Q42 54 48 60Q55 54 56 61Q55 65 48 69ZM80 68Q98 63 89 41'
  ],
  hat: [
    'M12 56 12 22 31 37 63 34 82 18 85 46Q98 83 47 85Q4 86 12 56Z',
    'M31 33 39 5 61 33M36 19l13-4M30 54v3m33-5v3M42 60q4 12 12-1ZM7 59l13 2m58-3 16-4M12 71l-6 3m76-7 10 3'
  ],
  highFive: [
    'M23 47Q9 40 15 10L32 22 48 20 63 8Q72 34 57 46L69 39 76 20C72 2 97 5 91 24Q88 52 64 62L69 87Q42 94 14 87Q9 69 23 47Z',
    'M25 32v2M49 31v2M34 39h5M23 47Q35 53 49 47M31 65l-2 21M77 28l12 3'
  ],
  hammock: [
    'M5 21Q47 112 95 20Q88 86 49 86Q12 84 5 21ZM24 47 21 16 37 27 55 25 70 13 74 47',
    'M31 38q4 6 9 0M55 37q4 6 9 0M44 46h5M72 62Q89 74 79 88Q71 95 67 85'
  ],
  twins: [
    'M11 43 8 19 22 29 34 27 46 16 49 42Q54 66 28 66Q5 66 11 43ZM51 40 54 14 68 24 78 24 91 13 90 40Q98 63 72 64Q45 63 51 40Z',
    'M18 43v2M37 42v2M26 52h3M61 40v2M80 40v2M69 49h3M17 65 12 85Q50 91 88 84L83 63M49 61v25'
  ],
  boot: [
    'M40 49 37 12 52 22 66 21 81 9 82 49M34 48 89 46 88 59 36 61ZM41 61Q40 69 22 69Q4 69 8 88Q46 94 85 87L83 60',
    'M47 34v2M71 33v2M55 41h6M25 70l-2 19M61 67l2 8'
  ],
  yawn: [
    'M12 48 13 13 33 26Q51 21 67 26L87 12 88 47Q100 89 50 91Q0 89 12 48Z',
    'M23 47q7-10 14-1M62 45q7-10 14 0M46 49h7M49 55C32 53 34 82 49 82S68 53 49 55ZM39 73q9-7 20 0M18 57 4 54M82 56l13-4'
  ],
  teapot: [
    'M24 44 20 13 35 23 51 21 66 8 69 44M19 45 71 43C102 93 1 105 19 45ZM15 55C-2 42 4 78 17 72M77 57 94 41Q95 70 75 75',
    'M30 34v1M55 32v1M40 39h4M35 63q11 10 22-1'
  ],
  tiptoe: [
    'M14 47 10 21 25 30 37 29 50 17 52 37C72 30 86 44 82 58L87 82Q78 89 74 81L65 66 40 68 34 85Q23 91 23 81L24 62Q12 60 14 47Z',
    'M20 43v1M39 41v1M26 50h3M79 45C100 41 95 8 78 14Q65 19 76 28M56 37l4 10M67 38l4 8'
  ],
  astronaut: [
    'M12 47C10 0 90-8 88 45Q88 76 50 76Q12 76 12 47ZM22 53 22 25 39 36 58 34 75 22 77 51Q76 66 49 66Q23 66 22 53Z',
    'M34 47v2M62 46v2M45 55h5M29 74 24 89 76 89 71 73M12 38 5 39 6 54 12 55M88 37 95 37 94 53 88 54'
  ],
  paperBag: [
    'M16 31 37 36 52 30 69 35 86 28 89 89Q50 94 12 88ZM29 32Q26 6 50 8Q74 7 72 33',
    'M27 66 27 44 41 53 58 52 73 42 74 65Q75 79 50 80Q27 80 27 66ZM37 63v2M62 62v2M47 70h5'
  ],
  upsideDown: [
    'M6 18Q48 22 94 15M22 22Q3 52 17 87L36 73Q48 78 64 72L83 86Q96 48 78 19',
    'M26 18C23 3 43 1 41 19M59 18C56 2 77 2 74 17M30 54v3M68 52v3M43 42q5-8 11 0M18 46 5 49M80 43l14 3'
  ],
  heartHug: [
    'M22 52Q9 44 16 11L34 23 61 22 80 8Q90 38 76 51M49 88C-15 48 29 33 49 53C70 29 113 49 49 88Z',
    'M30 34v2M65 33v2M43 41q5 5 10-1M22 56Q4 54 14 68Q19 73 29 66M76 55Q96 52 86 67Q82 72 70 65'
  ],
  roll: [
    'M13 50Q19 36 26 41C10 14 36 7 40 35Q48 36 60 29C61 4 85 8 75 35Q97 47 84 68Q73 84 45 77L29 89 27 76 9 81 13 64Q7 57 13 50Z',
    'M25 61v1M42 56v1M35 66h3M43 43Q61 55 47 62M81 71Q99 81 88 89Q77 95 69 88'
  ],
  treeClimb: [
    'M60 6 57 91M76 6 74 91M55 47Q18 56 15 36L13 11 28 22 41 21 54 10 57 32M27 48Q5 74 34 83Q55 90 57 62',
    'M24 33v2M44 32v2M32 40h3M44 50Q72 41 67 56Q64 63 45 62M23 77C6 77 3 89 17 91M60 23l14-6M58 78l16-7'
  ],
  bowTie: [
    'M12 45 11 10 33 24Q51 19 67 23L86 9 87 44Q95 68 50 67Q5 68 12 45ZM48 78Q17 56 23 90Q34 93 48 81Q79 103 75 70Q64 66 48 78Z',
    'M28 39v3M68 38v3M40 50q5 8 9 0 5 8 10-1M17 48 5 46M82 47l13-3'
  ],
  grooming: [
    'M21 48 11 23 29 28 43 21 51 6 61 34Q67 46 49 56Q79 48 76 83Q51 96 21 86Q11 66 21 48Z',
    'M24 39q4 4 7-3M42 32q5 4 8-3M36 43l5-2M34 81Q45 51 33 52Q22 53 27 70M71 65C86 60 81 35 91 39Q101 63 77 77'
  ],
  doughnut: [
    'M17 40 14 9 34 21 60 20 79 7 80 38C103 54 91 90 49 90C6 90-4 57 17 40ZM17 40Q48 56 80 38',
    'M29 32v1M65 30v1M43 39h6M35 65C36 52 65 52 65 65S34 78 35 65ZM17 57l4 5M74 57l5-4M48 80l5 2'
  ],
  window: [
    'M10 83 11 34C13 0 88-5 89 37L89 83M5 84 95 84M25 83Q18 68 34 58Q23 54 26 30L41 39 54 38 70 27Q75 51 62 57Q79 68 70 83',
    'M34 58q13 7 28-1M44 39l1 8M54 38l-1 8M53 76Q46 95 70 93'
  ],
  reading: [
    'M19 44 16 10 34 22 60 21 78 8 80 44M49 52Q32 42 8 45L12 82Q34 81 50 90Q67 81 88 82L92 43Q68 41 49 52L50 90',
    'M29 33l7 2M61 34l7-3M44 40h6M21 59l15 3M22 69l9 2M64 61l14-4M64 71l9-3'
  ],
  bowl: ['M17 44 7 78Q48 86 93 78L82 43ZM23 42Q24 22 37 28Q49 7 60 26Q75 21 78 42M43 60h13'],
  scratchPost: ['M10 89 91 88M33 86 35 23 64 22 65 88M34 47l30-15M34 68l30-15M15 22 14 9 84 9 85 21ZM82 23v26M82 49c-15 0-13 20 0 20s13-20 0-20Z'],
  igloo: ['M8 80 10 47 13 11 34 25Q49 20 65 25L86 10 91 80Q50 88 8 80ZM33 82 33 59C33 34 68 32 68 59L68 82'],
  collar: ['M8 26Q50 49 92 24L90 45Q50 66 10 46ZM49 56v9M49 65C28 64 29 92 49 91C69 90 68 63 49 65ZM50 80v9'],
  featherWand: ['M8 90 50 11Q81 9 79 43M79 43Q44 44 51 84Q83 75 79 43ZM63 64 78 46'],
  carrier: ['M8 78 13 35Q14 26 26 26H75Q85 26 86 36L92 79ZM33 25Q31 5 52 7Q69 7 67 25M20 77 23 43 56 42 57 78M39 44v33M71 42v13'],
  kibbleBag: ['M19 12 80 11 75 29 85 86 13 87 24 30ZM24 30 75 29M38 57Q51 38 70 56Q52 76 38 57L29 65 30 49Z'],
  foodTin: ['M13 30C11 10 87 10 87 29S13 50 13 30ZM13 30 16 76Q51 94 85 75L87 29M30 58l11 8-10 6M41 66l27-2'],
  brush: ['M12 25Q11 14 22 13L77 12Q89 12 87 25L85 47 61 48 60 80Q50 97 40 81L39 48 13 48ZM30 26v9M49 26v9M68 26v9'],
  fountain: ['M10 58Q51 64 90 57L81 82Q49 88 19 82ZM49 56V33C47 8 17 11 20 34M50 38Q69 12 81 34M20 44v2M81 43v2'],
  bed: ['M12 59C-3 7 99 2 88 59M26 51C44 59 56 59 74 50C94 41 104 83 74 83L23 83C-1 82 4 41 26 51ZM23 51l4 15M76 50l-4 15'],
  fishTreat: ['M7 78 64 19 84 38 26 95ZM57 26l19 19M64 19 73 6 95 28 84 38M26 57l17 18'],
  tunnel: ['M28 20C-2 22 1 87 29 87C56 87 56 21 28 20ZM28 20 70 11C94 6 103 69 75 75L29 87M50 16Q78 39 60 79'],
  teaser: ['M11 89Q10 43 42 34Q70 25 79 48M42 34 29 15M80 47C56 44 56 79 79 80C101 79 98 48 80 47ZM79 80l-7 11'],
  catGrass: ['M18 53 82 52 73 87 29 88ZM34 52Q29 26 9 18Q35 16 43 37L51 7 60 37Q71 16 91 19Q73 34 69 52'],
  plush: ['M20 40C-7 29 16-1 33 23Q50 14 66 23C86-3 105 31 79 40C97 97 4 98 20 40ZM36 47v2M64 46v2M45 61h9'],
  ball: ['M50 10C-4 10-2 89 50 90C103 91 104 9 50 10ZM23 20Q65 31 72 82M13 65Q42 60 58 39'],
  feather: ['M12 90 61 39M26 74Q15 22 87 11Q84 78 26 74ZM71 58l-14 1'],
  tag: ['M50 27 87 52 52 90 13 54ZM49 26V8M47 49h5'],
  scratch: ['M8 72Q31 55 43 17M28 87Q54 65 65 22M57 84Q76 69 88 34'],
  yarn: ['M77 68C54 92 9 83 8 46C5 5 63-6 79 30Q88 47 77 68Q81 83 95 75M13 29Q51 27 69 74M9 42Q34 38 55 79M28 13 34 31M41 9 48 26M43 39Q58 20 74 24M55 48Q68 35 81 38M63 58Q70 52 82 51'],
  mouse: ['M17 62C15 24 52 22 72 41L92 65Q61 80 27 72Q3 70 8 88M40 41C24 18 58 5 60 30Q61 41 51 45M71 54h1M88 64h5'],
  crown: ['M16 77 6 24 34 46 51 14 67 45 93 21 85 77Q50 70 16 77ZM20 61h62'],
  moon: ['M71 9C12 10 2 72 44 87Q73 97 93 59C56 78 35 33 71 9Z'],
  bloom: ['M37 33C24 4 75 2 62 31C96 11 105 59 71 54C108 74 62 104 51 73C38 111-1 79 27 57C-9 65 4 15 37 33Z M45 49Q48 39 56 47Q58 57 47 57Z'],
  bones: ['M19 32 19 70M18 50 66 51 86 28 86 76 66 51M35 32 27 50 35 70M53 33 45 51 54 68M17 50 4 39M17 50 3 61'],
  smile: ['M26 25v4M73 23v5M14 54Q49 102 89 50'],
  spark: ['M49 8 50 91M10 50 92 48M22 21 78 80M21 78 76 21'],
  bolt: ['M59 5 17 57 46 55 39 94 82 39 53 42Z'],
  note: ['M68 70 67 12 91 34M65 70C42 48 12 69 18 83Q53 97 65 70Z'],
  leaf: ['M16 80Q5 26 90 12Q87 83 16 80ZM10 89 59 44'],
  bow: ['M47 48C-5-11-2 111 47 59Q96 110 96 0 47 48Z'],
  bell: ['M17 70Q29 57 28 39Q50-12 74 39Q73 57 85 68ZM40 77Q50 97 62 76'],
  comet: ['M12 83 40 58M7 56 25 43M42 91 55 73M67 9 75 31 94 34 78 48 80 68 62 55 42 64 49 43 35 26 56 29Z'],
  zzz: ['M15 29 78 22 25 78 88 73'],
  swirl: ['M54 52Q65 38 46 34Q14 41 36 66C76 96 112 23 57 13Q7 6 6 57'],
  drop: ['M50 8C29 42 4 64 34 84C71 103 98 68 50 8Z'],
  ribbon: ['M8 51Q27 12 50 52T93 51'],
  sun: ['M48 29C20 29 21 72 48 72C79 73 76 26 48 29ZM50 6v7m0 74v7M4 49h9m74 0h8M17 17l6 6m55 54 6 6m-67-1 6-6m55-55 6-6']
};

const paths = new Map();

function stamp(ctx, name, x, y, size, angle, progress = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size / 100, size / 100);
  ctx.translate(-50, -50);
  ctx.lineWidth = Math.max(5, 45 / size);
  if (!paths.has(name)) paths.set(name, motifs[name].map(d => new Path2D(d)));
  for (const [i, path] of paths.get(name).entries()) {
    if (progress < 1) {
      const start = i * .32;
      if (progress <= start) break;
      const t = (progress - start) / (1 - start);
      if (name === 'paw') ctx.globalAlpha = t;
      else ctx.setLineDash([(i ? 170 : 430) * t, 1000]);
    }
    if (name === 'paw') {
      ctx.fill(path);
      continue;
    }
    if (i === 2) ctx.lineWidth = 7;
    ctx.stroke(path);
  }
  ctx.restore();
}

const cats = [
  'pounce', 'sleepy', 'box', 'sit', 'cat', 'wink', 'loaf', 'stretch', 'curl', 'wave', 'peek', 'back',
  'mug', 'flying', 'pawsUp', 'blanket', 'shades', 'fishHug', 'belly', 'scarf', 'typing', 'hat',
  'highFive', 'hammock', 'twins', 'boot', 'yawn', 'teapot', 'tiptoe', 'astronaut', 'paperBag',
  'upsideDown', 'heartHug', 'roll', 'treeClimb', 'bowTie', 'grooming', 'doughnut', 'window', 'reading'
];
const toys = [
  'fish', 'tail', 'paw', 'yarn', 'crown', 'mouse', 'bloom', 'bones', 'moon', 'bell', 'sun', 'comet',
  'bowl', 'scratchPost', 'igloo', 'collar', 'featherWand', 'carrier', 'kibbleBag', 'foodTin',
  'brush', 'fountain', 'bed', 'fishTreat', 'tunnel', 'teaser', 'catGrass', 'plush'
];
const marks = ['heart', 'star', 'smile', 'spark', 'bolt', 'note', 'leaf', 'bow', 'zzz', 'swirl', 'drop', 'ribbon', 'ball', 'feather', 'tag', 'scratch'];

function motifPicker(random) {
  const decks = new Map();
  return group => {
    if (!decks.has(group)) decks.set(group, {remaining: [], last: null});
    const deck = decks.get(group);
    const pool = deck.remaining;
    if (!pool.length) {
      pool.push(...group);
      // Put the previous pick out of reach for the first draw of a new cycle.
      if (deck.last) {
        const i = pool.indexOf(deck.last);
        [pool[i], pool[pool.length - 1]] = [pool.at(-1), pool[i]];
      }
    }
    const limit = pool.length - Number(pool.length === group.length && deck.last !== null);
    deck.last = pool.splice(Math.floor(random() * limit), 1)[0];
    return deck.last;
  };
}

const penFonts = {
  'Playpen Sans': '525 100px "Playpen Sans", sans-serif',
  'Patrick Hand': '400 100px "Patrick Hand", sans-serif',
  Mali: '600 100px "Mali", sans-serif',
  Sriracha: '400 100px "Sriracha", sans-serif'
};
const penFont = penFonts['Playpen Sans'];

function captionLayout(ctx, text, positions, n, random, font = penFont) {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = 'left';
  const chars = Array.from(text.normalize().trim().replace(/\s+/g, ' '));
  let top = 0, bottom = 0;
  const glyphs = chars.map(char => {
    const m = ctx.measureText(char);
    const tilt = (random() - .5) * .16;
    const lift = (random() - .5) * 7;
    const scale = .95 + random() * .1;
    const advance = char === ' ' ? 34 : m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    const extra = Math.abs(tilt) * advance / 2;
    top = Math.max(top, m.actualBoundingBoxAscent * scale + extra - lift);
    bottom = Math.max(bottom, m.actualBoundingBoxDescent * scale + extra + lift);
    return {char, advance, width: advance + 7 + random() * 4, offset: m.actualBoundingBoxLeft - advance / 2, tilt, lift, scale};
  });
  ctx.restore();

  // Balance measured line widths for each possible row count. Break inside a
  // word only when that word alone would otherwise force very small type.
  const maxRows = Math.min(5, glyphs.length);
  const best = Array.from({length: maxRows + 1}, () => []);
  best[0][0] = {width: 0, score: 0};
  let chosen;
  const bands = positions.slice(1).map((end, i) => ({top: positions[i] + 3.5, bottom: end - 2.5, lines: 0}));
  for (let rows = 1; rows <= maxRows; rows++) {
    for (let end = rows; end <= glyphs.length; end++) {
      if (glyphs[end - 1].char === ' ') continue;
      let width = 0;
      for (let start = end - 1; start >= rows - 1; start--) {
        width += glyphs[start].width;
        if (glyphs[start].char === ' ') continue;
        const split = start > 0 && glyphs[start - 1].char !== ' ';
        const prev = best[rows - 1][split || start === 0 ? start : start - 1];
        if (!prev) continue;
        const score = prev.score + width * width + (split ? 900000 : 0);
        if (score < (best[rows][end]?.score ?? Infinity)) {
          best[rows][end] = {width: Math.max(prev.width, width), score, start, end, prev, split: split || prev.split};
        }
      }
    }
    const space = b => (b.bottom - b.top) / (b.lines + 1);
    bands.reduce((a, b) => space(a) > space(b) ? a : b).lines++;
    const last = best[rows][glyphs.length];
    if (!last) continue;
    const height = Math.min(n * .18, ...bands.filter(b => b.lines).map(b => (b.bottom - b.top) / b.lines));
    const sy = Math.min(height * .85 / (top + bottom), (n - 16) * 1.16 / last.width);
    const score = sy * (last.split ? .68 : 1);
    if (chosen && chosen.score >= score) continue;
    const centers = bands.flatMap(b => Array.from({length:b.lines}, (_, i) => (b.top + b.bottom) / 2 + (i - (b.lines - 1) / 2) * height));
    chosen = {score, last, centers, sy, sx: Math.min(sy, (n - 16) / last.width)};
  }
  const {centers, sx, sy} = chosen;
  let row = chosen.last;
  return centers.reverse().map(y => {
    const letters = glyphs.slice(row.start, row.end);
    let width = 0;
    for (const letter of letters) {
      letter.center = width + letter.advance / 2;
      width += letter.width;
    }
    row = row.prev;
    return {letters, width, x: n / 2, y, sx, sy, baseline: (top - bottom) / 2, height: (top + bottom) * sy};
  }).reverse();
}

function sketch(ctx, code, text, seed, font = penFont) {
  const n = code.size;
  const random = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
  const pick = motifPicker(random);
  const occupied = [];
  const lettering = [];
  function reserve(x, y, w, h) {
    occupied.push({x, y, w: w / 2, h: h / 2});
  }
  reserve(4, 4, 9, 9);
  reserve(n - 4, 4, 9, 9);
  reserve(4, n - 4, 9, 9);
  const positions = code.getAlignmentPatternPositions();
  for (const x of positions) for (const y of positions) {
    if (code.getModule(x, y) && !(x === 6 && (y === 6 || y === n - 7)) && !(y === 6 && x === n - 7)) {
      reserve(x + .5, y + .5, 5.3, 5.3);
    }
  }

  if (text.trim()) {
    ctx.save();
    ctx.font = font;
    ctx.textAlign = 'left';
    for (const line of captionLayout(ctx, text, positions, n, random, font)) {
      const {x, y, width, height, sx, sy, letters, baseline} = line;
      reserve(x, y, width * sx + .9, height + .7);
      lettering.push(occupied.at(-1));
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(sx, sy);
      for (const letter of letters) {
        if (letter.char === ' ') continue;
        ctx.save();
        ctx.translate(letter.center - width / 2, baseline + letter.lift);
        ctx.rotate(letter.tilt);
        ctx.scale(1, letter.scale);
        ctx.fillText(letter.char, letter.offset, 0);
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // Pack big poses first, then use the gaps between ears and tails for tiny marks.
  const figures = [];
  function place(x, y, size, group) {
    const r = size / 2;
    if (occupied.some(b => Math.abs(b.x - x) < b.w + r && Math.abs(b.y - y) < b.h + r)) return false;
    // Timing stripes must stay clear of faces, ears and small line art.
    if (Math.abs(x - 6.5) < r + .25 || Math.abs(y - 6.5) < r + .25) return false;
    const name = pick(group);
    const angle = (random() - .5) * (group === cats ? .22 : .42);
    stamp(ctx, name, x, y, size * .92, angle);
    reserve(x, y, size, size);
    figures.push({...occupied.at(-1), cat: group === cats, name, angle});
    return true;
  }
  // Leave the finder and alignment squares clear at both ends of the right edge.
  const gap = (n - 18) / 3;
  const size = Math.min(7, gap - .5);
  for (let i = 0; i < 3; i++) {
    place(n - size / 2, 9 + (i + .5) * gap + (random() - .5) * .3, size, cats);
  }
  for (const side of [0, 1, 2]) {
    const edge = side === 1 ? Math.min(8.5, n * .2) : 6;
    for (let i = 0; i < 36; i++) {
      const along = 9 + edge / 2 + random() * (n - 18 - edge);
      const across = side === 1 ? n - edge / 2 : edge / 2;
      if (place(side < 2 ? along : across, side < 2 ? across : along, edge, cats)) break;
    }
  }
  for (const [size, group] of [[11, cats], [8.5, cats], [7, cats], [5.8, cats], [5.4, toys], [4.5, toys], [3.7, marks], [3, marks]]) {
    const s = size * Math.max(1, n / 68);
    for (let i = 0; i < 400; i++) place(s / 2 + random() * (n - s), s / 2 + random() * (n - s), s, group);
  }
  return {lettering, figures};
}

// Capture the function map before the encoder discards it. All-zero codewords
// expose the mask alone, so each sampled ink bit can be unmasked directly.
class SketchCode extends QrCode {
  drawCodewords(bytes) {
    this.fixed = this.isFunction;
    super.drawCodewords(bytes);
  }
}

function inkCells(base, pixels, step, lettering, figures) {
  const n = base.size;
  const cells = [];
  const delta = Math.round(step * .23);
  for (let right = n - 1; right > 0; right -= 2) {
    if (right === 6) right--;
    for (let row = 0; row < n; row++) {
      const y = (right + 1) & 2 ? row : n - 1 - row;
      for (let x = right; x >= right - 1; x--) {
        if (base.fixed[y][x]) continue;
        const cx = Math.floor((x + .5) * step), cy = Math.floor((y + .5) * step);
        let sum = 0;
        for (let j = -delta; j <= delta; j += delta) {
          for (let i = -delta; i <= delta; i += delta) sum += pixels.data[((cy + j) * pixels.width + cx + i) * 4];
        }
        const tone = pixels.data[(cy * pixels.width + cx) * 4] * .5 + sum / 18;
        // A small correction on a contour is less visible than a dot on blank paper.
        const contains = b => Math.abs(b.x - x - .5) < b.w && Math.abs(b.y - y - .5) < b.h;
        const feature = lettering.some(contains) ? 500 : figures.some(b => b.cat && contains(b)) ? 105 : 0;
        const blank = sum === 9 * 255 ? 240 : 0;
        const cost = Math.abs(tone - 146) + feature + blank;
        cells.push({bit: (tone < 146) ^ base.getModule(x, y), cost});
      }
    }
  }
  return cells;
}

// A QR parity bit can be changed by toggling padding, never by editing the URL.
// Record how each padding bit affects the parity of a single QR block.
const parityCache = new Map();
function parityColumns(length, divisor) {
  // QR uses one generator per correction length; only sketch versions 6–11 reach here.
  const key = `${length}:${divisor.length}`;
  if (parityCache.has(key)) return parityCache.get(key);
  const columns = [];
  const unit = new Array(length).fill(0);
  for (let i = 0; i < length; i++) {
    unit[i] = 1;
    const remainder = QrCode.reedSolomonComputeRemainder(unit, divisor);
    unit[i] = 0;
    for (let k = 128; k; k >>= 1) {
      let bits = 0n;
      for (const b of remainder) bits = bits << 8n | BigInt(QrCode.reedSolomonMultiply(b, k));
      columns.push(bits);
    }
  }
  parityCache.set(key, columns);
  return columns;
}

function fitBlock(words, block, start, divisor, columns) {
  const end = words.length * 8;
  const parity = QrCode.reedSolomonComputeRemainder(words, divisor);
  let difference = 0n;
  for (let i = end; i < block.length; i++) {
    difference = difference << 1n | BigInt(block[i].bit ^ (parity[(i - end) >> 3] >> (7 - i % 8) & 1));
  }
  // Prefer changes on the edge of a pen stroke. Each pivot tracks the exact
  // padding edits needed to satisfy one more independent parity constraint.
  const order = [];
  for (let i = start; i < block.length; i++) order.push(i);
  order.sort((a, b) => block[a].cost - block[b].cost);
  const basis = new Map();
  for (const i of order) {
    let value = i < end ? columns[i] : 1n << BigInt(block.length - i - 1);
    let edit = i < end ? 1n << BigInt(i) : 0n;
    while (value) {
      const key = value & -value;
      const pivot = basis.get(key);
      if (!pivot) {
        basis.set(key, {value, edit});
        break;
      }
      value ^= pivot.value;
      edit ^= pivot.edit;
    }
    if (basis.size === divisor.length * 8) break;
  }
  let edits = 0n;
  while (difference) {
    const pivot = basis.get(difference & -difference);
    edits ^= pivot.edit;
    difference ^= pivot.value;
  }
  for (let i = start; i < end; i++) if (edits >> BigInt(i) & 1n) words[i >> 3] ^= 128 >> (i % 8);
}

function fitSketch(data, base, pixels, step, lettering, figures) {
  const v = base.version;
  const level = base.errorCorrectionLevel;
  const length = QrCode.getNumDataCodewords(v, level);
  const count = QrCode.NUM_ERROR_CORRECTION_BLOCKS[level.ordinal][v];
  const checks = QrCode.ECC_CODEWORDS_PER_BLOCK[level.ordinal][v];
  const cells = inkCells(base, pixels, step, lettering, figures);
  const words = new Array(length).fill(0);
  const header = v < 10 ? 1 : 2;
  words[0] = 0x40;
  words[header - 1] |= data.length >> 4;
  words[header] = data.length << 4 & 255;
  data.forEach((byte, i) => {
    words[header + i] |= byte >> 4;
    words[header + i + 1] = byte << 4 & 255;
  });
  const padding = (header + data.length + 1) * 8;
  const divisor = QrCode.reedSolomonComputeDivisor(checks);
  const short = Math.floor(length / count);
  const shortBlocks = count - length % count;
  let offset = 0;
  for (let b = 0; b < count; b++) {
    const len = short + Number(b >= shortBlocks);
    const start = Math.max(0, padding - offset * 8);
    if (start < len * 8) {
      // Undo QR interleaving so each block can be shaped independently.
      const block = [];
      for (let j = 0; j < len + checks; j++) {
        const word = j >= len ? length + (j - len) * count + b : j * count + b - (j === short ? shortBlocks : 0);
        for (let k = 0; k < 8; k++) block.push(cells[word * 8 + k]);
      }
      const part = words.slice(offset, offset + len);
      for (let i = start; i < len * 8; i++) part[i >> 3] |= block[i].bit << (7 - i % 8);
      fitBlock(part, block, start, divisor, parityColumns(len, divisor));
      for (let i = 0; i < len; i++) words[offset + i] = part[i];
    }
    offset += len;
  }
  return new QrCode(v, level, words, base.mask);
}

// A solid center keeps the module dark even when the eyes shrink to one pixel.
const strokeHead = new Path2D('M-.57-.22 Q-.64-.82-.52-.77 L-.19-.43 Q0-.47.19-.43 L.52-.77 Q.64-.82.57-.22 C.91.71-.91.71-.57-.22Z');
const strokeEyes = new Path2D('M-.34-.11a.11.135 0 1 0 .22 0a.11.135 0 1 0-.22 0 M.12-.11a.11.135 0 1 0 .22 0a.11.135 0 1 0-.22 0');
const strokeWink = new Path2D('M-.36-.2 Q-.24-.09-.13-.18 L-.14-.06 Q-.28.03-.36-.2Z M.12-.11a.11.135 0 1 0 .22 0a.11.135 0 1 0-.22 0');
const strokeWhiskers = new Path2D('M-.48.04l-.38-.07M-.47.18l-.35.11M.48.04l.37-.1M.47.18l.33.13');

const dotPaw = new Path2D('M-.38.21C-.37.04-.18-.23 0-.23S.39.05.38.22Q.36.43.1.35Q0 .31-.11.36Q-.39.43-.38.21Z');
for (const [x, y] of [[-.43, -.22], [-.17, -.46], [.17, -.46], [.43, -.22]]) {
  dotPaw.moveTo(x + .125, y);
  dotPaw.ellipse(x, y, .125, .15, x, 0, Math.PI * 2);
}
const dotHeart = new Path2D('M0 .49C-.96-.13-.35-.77 0-.34C.37-.77.93-.12 0 .49Z');
const dotStar = new Path2D('M0-.6Q.12-.12.56 0Q.1.12 0 .58Q-.14.11-.56 0Q-.12-.12 0-.6Z');

function dotGlyph(code, x, y, lettering, fixed, protectedCells) {
  if (x === 6 || y === 6) return;
  if (!fixed && (code.getModule(x - 1, y) || code.getModule(x + 1, y) || code.getModule(x, y - 1) || code.getModule(x, y + 1))) return;
  if (lettering.some(b => Math.abs(b.x - x - .5) < b.w + 1.6 && Math.abs(b.y - y - .5) < b.h + 1.6)) {
    return (x + y) % 2 ? dotStar : dotHeart;
  }
  for (let j = y - 2; j <= y + 2; j++) {
    for (let i = x - 2; i <= x + 2; i++) {
      // Count nearby dots, not ink inside drawings or diagonal corners of a 5×5 box.
      if (Math.abs(i - x) + Math.abs(j - y) === 2 && code.getModule(i, j) && !protectedCells[j * code.size + i]) return dotPaw;
    }
  }
  return strokeHead;
}

function blendDot(ctx, pixels, index, step, x, y, r) {
  // Bridge only to ink already inside this module, never to another QR bit.
  for (let d = Math.ceil(r * step); d < step / 2; d++) {
    for (const [dx, dy] of [[d, 0], [-d, 0], [0, d], [0, -d]]) {
      if (pixels.data[index + 4 * (dx + dy * pixels.width)] >= 146) continue;
      ctx.beginPath();
      ctx.lineWidth = 2 * r;
      ctx.moveTo(x, y);
      ctx.lineTo(x + dx / step, y + dy / step);
      ctx.stroke();
      return;
    }
  }
}

function trace(ctx, code, base, radius, pixels, step, protectedCells, lettering) {
  const n = code.size;
  const squares = [[0, 0, 7], [n - 7, 0, 7], [0, n - 7, 7]];
  const heads = [];
  function addHead(x, y) {
    // Keep ears and whiskers off timing marks, alignment squares and the quiet zone.
    if (!x || !y || x === n - 1 || code.getModule(x, y - 1)) return false;
    for (let i = x - 1; i <= x + 1; i++) {
      if (base.fixed[y][i] || base.fixed[y - 1][i]) return false;
    }
    if (protectedCells[(y - 1) * n + x] || heads.some(h => Math.abs(h.x - x) < 3 && Math.abs(h.y - y) < 3)) return false;
    heads.push({x, y});
    return true;
  }
  const a = code.getAlignmentPatternPositions();
  for (const x of a) for (const y of a) {
    if (x === 6 && (y === 6 || y === n - 7) || y === 6 && x === n - 7) continue;
    squares.push([x - 2, y - 2, 5]);
  }
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const fixed = base.fixed[y][x];
      const dark = code.getModule(x, y);
      const cx = x + .5, cy = y + .5;
      const index = (Math.floor(cy * step) * pixels.width + Math.floor(cx * step)) * 4;
      const correction = (pixels.data[index] < 146) !== dark;
      const protectedInk = protectedCells[y * n + x];
      const r = protectedInk ? radius - .045
        : fixed ? .32 : correction ? Math.max(.22, radius) : radius;
      ctx.fillStyle = dark ? ink : 'white';
      if (dark && correction && radius < .29 && !(fixed && radius >= .275)) {
        if (protectedInk === 2) blendDot(ctx, pixels, index, step, cx, cy, r);
        else if (!protectedInk && pixels.data[index] === 255) {
          const glyph = dotGlyph(code, x, y, lettering, fixed, protectedCells);
          if (glyph) {
            ctx.save();
            ctx.translate(cx, cy);
            // Keep the original dark core under the toes and the tips of stars.
            if (glyph !== strokeHead) {
              ctx.beginPath();
              ctx.arc(0, 0, r, 0, Math.PI * 2);
              ctx.fill();
            }
            if (!x || !y || x === n - 1 || y === n - 1) ctx.scale(.64, .64);
            else if (fixed) ctx.scale(.85, .85);
            ctx.fill(glyph);
            if (glyph === strokeHead) {
              ctx.fillStyle = 'white';
              ctx.fill(strokeEyes);
            }
            ctx.restore();
            continue;
          }
        }
      }
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      if (dark && correction && !fixed) {
        // Join only empty margins of stamps, not their internal pen strokes.
        if (pixels.data[index] !== 255) continue;
        for (const [dx, dy] of [[1, 0], [0, 1]]) {
          if (!code.getModule(x + dx, y + dy) || base.fixed[y + dy][x + dx]) continue;
          const nearArt = protectedInk || protectedCells[(y + dy) * n + x + dx];
          const stride = (dx + dy * pixels.width) * 4;
          const mid = index + stride * Math.floor(step / 2);
          if (pixels.data[index + stride * step] !== 255 || pixels.data[mid] !== 255) continue;
          if (nearArt) {
            const offset = (dy + dx * pixels.width) * 4 * Math.round(step * .35);
            if (pixels.data[mid - offset] !== 255 || pixels.data[mid + offset] !== 255) continue;
          }
          ctx.lineWidth = 2 * (nearArt ? radius - .045 : r);
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + dx, cy + dy);
          ctx.stroke();
          if (!nearArt && !addHead(x, y) && dx) addHead(x + 1, y);
        }
      }
    }
  }
  for (const {x, y} of heads) {
    ctx.save();
    ctx.translate(x + .5, y + .5);
    ctx.fillStyle = ink;
    ctx.fill(strokeHead);
    ctx.lineWidth = .095;
    ctx.stroke(strokeWhiskers);
    ctx.fillStyle = 'white';
    ctx.fill((x + y) % 3 ? strokeEyes : strokeWink);
    ctx.restore();
  }
  for (const [x, y, size] of squares) {
    ctx.fillStyle = 'white';
    const space = size === 7 ? 1 : 0;
    ctx.fillRect(x - space, y - space, size + space * 2, size + space * 2);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x + .5, y + .5, size - 1, size - 1, .75);
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.roundRect(x + 2, y + 2, size - 4, size - 4, .44);
    ctx.fill();
  }
}

async function readQRImage(file) {
  if (file.size > 15 * 1024 * 1024) throw new DOMException('Image file too large', 'QuotaExceededError');
  const [w, h] = await imageDimensions(file);
  if (!w || !h) throw new DOMException('Invalid image dimensions', 'InvalidStateError');
  if (w * h > maxImportPixels) throw new DOMException('Too many pixels', 'QuotaExceededError');

  const scale = Math.min(1, 2048 / Math.max(w, h));
  const width = Math.max(1, Math.round(w * scale));
  const height = Math.max(1, Math.round(h * scale));
  let bitmap;
  try {
    bitmap = await createImageBitmap(file, scale < 1 ? {resizeWidth: width, resizeHeight: height} : {});
  } catch {
    throw new DOMException('Cannot decode image', 'InvalidStateError');
  }
  const canvas = document.createElement('canvas');
  let ctx;
  try {
    // Respect EXIF rotations and bound the canvas even if resize options were ignored.
    const rotated = (bitmap.width > bitmap.height) !== (w > h);
    canvas.width = rotated ? height : width;
    canvas.height = rotated ? width : height;
    ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  } finally {
    bitmap.close();
  }
  const code = await scanPixels(ctx.getImageData(0, 0, canvas.width, canvas.height), 'attemptBoth');
  if (!code) return null;
  // jsQR reports ECI without applying it and silently drops undecodable byte text.
  if (code.chunks.some(chunk => chunk.type === 'eci' && chunk.assignmentNumber !== 26)) {
    throw new DOMException('Unsupported QR encoding', 'NotSupportedError');
  }
  const bytes = new TextEncoder().encode(code.data);
  if (bytes.length !== code.binaryData.length || bytes.some((byte, i) => byte !== code.binaryData[i])) {
    throw new DOMException('QR text cannot round-trip as UTF-8', 'NotSupportedError');
  }
  return code.data;
}

const maxImportPixels = 50_000_000;

async function imageDimensions(file) {
  // Sniff the file, not its extension or clipboard MIME type.
  const head = new DataView(await file.slice(0, 32).arrayBuffer());
  const tag = (offset, text) => {
    if (head.byteLength < offset + text.length) return false;
    for (let i = 0; i < text.length; i++) if (head.getUint8(offset + i) !== text.charCodeAt(i)) return false;
    return true;
  };
  if (head.byteLength >= 24 && tag(0, '\x89PNG\r\n\x1a\n') && head.getUint32(8) === 13 && tag(12, 'IHDR')) {
    return [head.getUint32(16), head.getUint32(20)];
  }
  if (head.byteLength >= 10 && (tag(0, 'GIF87a') || tag(0, 'GIF89a'))) {
    const w = head.getUint16(6, true), h = head.getUint16(8, true);
    if (w * h > maxImportPixels) return [w, h];
    // A decoder can expand the logical screen to fit an outlying first frame.
    const gif = new DataView(await file.slice(0, 1024 * 1024).arrayBuffer());
    if (gif.byteLength >= 13) {
      const packed = gif.getUint8(10);
      let pos = 13 + (packed & 128 ? 6 << (packed & 7) : 0);
      while (pos < gif.byteLength && gif.getUint8(pos) === 0x21) {
        pos += 2;
        while (pos < gif.byteLength && gif.getUint8(pos)) pos += 1 + gif.getUint8(pos);
        pos++;
      }
      if (pos + 10 <= gif.byteLength && gif.getUint8(pos) === 0x2c) {
        return [Math.max(w, gif.getUint16(pos + 1, true) + gif.getUint16(pos + 5, true)),
                Math.max(h, gif.getUint16(pos + 3, true) + gif.getUint16(pos + 7, true))];
      }
    }
  }
  if (head.byteLength >= 26 && tag(0, 'BM')) {
    const dib = head.getUint32(14, true);
    if (dib === 12) return [head.getUint16(18, true), head.getUint16(20, true)];
    if (dib >= 40) return [head.getUint32(18, true), Math.abs(head.getInt32(22, true))];
  }
  if (head.byteLength >= 30 && tag(0, 'RIFF') && tag(8, 'WEBP')) {
    if (tag(12, 'VP8X')) {
      const size = offset => 1 + head.getUint16(offset, true) + head.getUint8(offset + 2) * 65536;
      return [size(24), size(27)];
    }
    if (tag(12, 'VP8L') && head.getUint8(20) === 0x2f) {
      const bits = head.getUint32(21, true);
      return [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1];
    }
    if (tag(12, 'VP8 ') && tag(23, '\x9d\x01\x2a')) {
      return [head.getUint16(26, true) & 0x3fff, head.getUint16(28, true) & 0x3fff];
    }
  }
  if (tag(0, '\xff\xd8')) {
    // Skip length-prefixed EXIF, thumbnails and color profiles, never scan compressed data.
    const jpeg = new DataView(await file.slice(0, 1024 * 1024).arrayBuffer());
    let pos = 2;
    while (pos < jpeg.byteLength && jpeg.getUint8(pos) === 0xff) {
      while (pos < jpeg.byteLength && jpeg.getUint8(pos) === 0xff) pos++;
      if (pos + 3 > jpeg.byteLength) break;
      const marker = jpeg.getUint8(pos++);
      const length = jpeg.getUint16(pos);
      if (marker === 0xda || marker === 0xd9 || length < 2 || pos + length > jpeg.byteLength) break;
      if (marker >= 0xc0 && marker <= 0xc2 && length >= 8) {
        return [jpeg.getUint16(pos + 5), jpeg.getUint16(pos + 3)];
      }
      pos += length;
    }
  }
  throw new DOMException('Invalid or unsupported image header', 'InvalidStateError');
}

// Local files cannot load a separate worker in Chromium. Yield between offline scans.
let scanner, scanId = 0;
const scansInFlight = new Map();
async function scanPixels(image, inversionAttempts = 'dontInvert') {
  if (location.protocol === 'file:' || !window.Worker) {
    await new Promise(resolve => setTimeout(resolve, 0));
    return jsQR(image.data, image.width, image.height, {inversionAttempts});
  }
  if (!scanner) {
    scanner = new Worker('scan.js?v=1');
    scanner.onmessage = ({data: {id, code}}) => {
      scansInFlight.get(id).resolve(code);
      scansInFlight.delete(id);
    };
    scanner.onerror = event => {
      scanner.terminate();
      scanner = null;
      for (const job of scansInFlight.values()) job.reject(new Error(event.message));
      scansInFlight.clear();
    };
  }
  const id = ++scanId;
  return new Promise((resolve, reject) => {
    scanner.postMessage({id, image, inversionAttempts}, [image.data.buffer]);
    scansInFlight.set(id, {resolve, reject});
  });
}

function contrastInk(color, percent) {
  if (percent === 100) return color;
  const target = percent < 100 ? 255 : 0;
  const amount = Math.abs(percent - 100) / (percent < 100 ? 100 : 50);
  return color.replace(/[\da-f]{2}/gi, pair => {
    const channel = parseInt(pair, 16);
    return Math.round(channel + (target - channel) * amount).toString(16).padStart(2, '0');
  });
}

async function sizeQR(source, width, payload) {
  const resize = width && width !== source.width;
  const output = resize ? document.createElement('canvas') : source;
  if (resize) output.width = output.height = width;
  const ctx = output.getContext('2d', {willReadFrequently: true});
  const side = output.width;
  async function matches() {
    return (await scanPixels(ctx.getImageData(0, 0, side, side)))?.data === payload;
  }
  if (!resize) return await matches() ? source : null;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, side, side);
  if (await matches()) return output;
  // Keep the extra white border proportional to the export resolution.
  ctx.fillStyle = 'white';
  for (let inset = 1; inset <= Math.max(2, side / 512); inset *= 2) {
    ctx.fillRect(0, 0, side, side);
    ctx.drawImage(source, inset, inset, side - 2 * inset, side - 2 * inset);
    if (await matches()) return output;
  }
  return null;
}

// Always tint the original, never a previous tint. Preserve antialiased edges.
function paintInk(source, target, color) {
  const width = source.width;
  target.width = target.height = width;
  const ctx = target.getContext('2d', {willReadFrequently: true});
  if (color === ink) {
    ctx.drawImage(source, 0, 0);
    return;
  }
  const image = source.getContext('2d').getImageData(0, 0, width, width);
  const pixels = image.data;
  const rgb = parseInt(color.slice(1), 16);
  const ramp = new Uint8ClampedArray(256 * 3);
  const range = 255 - parseInt(ink.slice(1, 3), 16);
  for (let i = 0; i < 256; i++) {
    const coverage = Math.min(1, (255 - i) / range);
    for (let k = 0; k < 3; k++) ramp[i * 3 + k] = 255 - (255 - (rgb >> (16 - k * 8) & 255)) * coverage;
  }
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i] === 255) continue;
    const j = pixels[i] * 3;
    pixels[i] = ramp[j];
    pixels[i + 1] = ramp[j + 1];
    pixels[i + 2] = ramp[j + 2];
  }
  ctx.putImageData(image, 0, 0);
}

// Leave the dense grid square and reserve a small gap between alignment marks for the cat.
function drawCompact(ctx, payload, seed, text, minimum, font) {
  const segments = qrcodegen.QrSegment.makeSegments(payload);
  // Prefer medium correction until a larger grid would leave under three pixels per module at 390 px.
  const medium = QrCode.Ecc.MEDIUM;
  const level = qrcodegen.QrSegment.getTotalBits(segments, 23) <= QrCode.getNumDataCodewords(23, medium) * 8 ? medium : QrCode.Ecc.LOW;
  const code = QrCode.encodeSegments(segments, level);
  const n = code.size;
  const strip = Math.round(n * .12);
  const side = n + 8 + strip;
  const step = Math.ceil(1152 / side);
  ctx.canvas.width = ctx.canvas.height = step * side;
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.scale(step, step);
  ctx.fillStyle = ctx.strokeStyle = ink;
  const left = Math.floor((side - n) / 2);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (code.getModule(x, y)) ctx.fillRect(left + x, y + 4, 1, 1);
    }
  }
  const positions = code.getAlignmentPatternPositions();
  const gap = Math.floor((positions.length - 1) / 2);
  const a = positions[gap], b = positions[gap + 1];
  const center = Math.floor((a + b) / 2);
  const fraction = level === QrCode.Ecc.MEDIUM ? .19 : .13;
  const radius = Math.min(Math.floor((b - a - 6) / 2), Math.floor(n * fraction / 2));
  const half = Math.max(2, radius - (minimum >= .29 ? 2 : minimum ? 1 : 0));
  const width = half * 2 + 1;
  const x = left + center, y = 4 + Math.floor(n / 2);
  ctx.fillStyle = 'white';
  ctx.fillRect(x - half, y - half, width, width);
  ctx.fillStyle = ink;
  ctx.lineCap = ctx.lineJoin = 'round';
  stamp(ctx, cats[seed % cats.length], x + .5, y + .5, width - .6, 0);
  const mid = side - strip / 2;
  if (text) {
    ctx.font = font.replace(/100px/, `${strip * .51}px`);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, side / 2, mid, n - 2.2 * strip);
  } else {
    for (let i = -1; i <= 1; i++) stamp(ctx, 'paw', side / 2 + i * strip, mid, strip * .48, i * .35);
  }
  ctx.resetTransform();
  return {n, step, compactSide: side};
}

async function drawQR(canvas, url, seed, text = '', minimum = 0, font = penFont, cancelled = () => false) {
  const ctx = canvas.getContext('2d', {willReadFrequently: true});
  const data = new TextEncoder().encode(url);
  const level = QrCode.Ecc.LOW;
  let version = 6;
  // At the phone-size grid limit, spend less padding on artwork before switching layouts.
  const maxSketch = 11;
  const capacity = QrCode.getNumDataCodewords(maxSketch, level);
  if (data.length * 2 + 4 > capacity) return drawCompact(ctx, url, seed, text, minimum, font);
  const dense = data.length * 3 + 4 > capacity;
  while (version < maxSketch && QrCode.getNumDataCodewords(version, level) < data.length * 3 + 4) version++;
  const base = new SketchCode(version, level, new Array(QrCode.getNumDataCodewords(version, level)).fill(0), seed & 7);
  const n = base.size;
  const step = Math.max(8, Math.ceil(1152 / (n + 8)));
  const width = (n + 8) * step;
  canvas.width = canvas.height = width;
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, width, width);
  ctx.scale(step, step);
  ctx.translate(4, 4);
  ctx.fillStyle = ctx.strokeStyle = ink;
  ctx.lineCap = ctx.lineJoin = 'round';
  const {lettering, figures} = sketch(ctx, base, text, seed, font);
  const protectedCells = new Uint8Array(n * n);
  for (const {x, y, w, h, cat} of [...lettering, ...figures]) {
    for (let j = Math.floor(y - h); j < y + h; j++) {
      for (let i = Math.floor(x - w); i < x + w; i++) {
        if (!base.fixed[j][i]) protectedCells[j * n + i] = cat ? 2 : 1;
      }
    }
  }
  const pixels = ctx.getImageData(step * 4, step * 4, n * step, n * step);
  const preview = document.createElement('canvas');
  const small = preview.getContext('2d', {willReadFrequently:true});
  const scans = async (context, w) => (await scanPixels(context.getImageData(0, 0, w, w)))?.data === url;
  function previewScans(side) {
    preview.width = preview.height = side;
    if (dense) small.imageSmoothingQuality = 'high';
    small.drawImage(canvas, 0, 0, side, side);
    return scans(small, side);
  }
  // Smaller cores disappear on some rasterizers, even when a single preview passes.
  const radii = dense ? [.29, .35, .39] : [.22, n > 49 ? .275 : .245, .29, .315];
  // A different QR mask moves conflicting bits without changing the drawing.
  for (let attempt = 0; attempt < 2; attempt++) {
    const pattern = attempt ? new SketchCode(version, level, new Array(QrCode.getNumDataCodewords(version, level)).fill(0), (base.mask + attempt * 3) % 8) : base;
    const code = fitSketch(data, pattern, pixels, step, lettering, figures);
    for (const radius of radii) {
      if (radius < minimum) continue;
      // Restore the sketch so a more conservative pass really removes the glyphs.
      if (attempt || radius !== radii[0]) ctx.putImageData(pixels, step * 4, step * 4);
      ctx.setTransform(step, 0, 0, step, step * 4, step * 4);
      trace(ctx, code, pattern, radius, pixels, step, protectedCells, lettering);
      ctx.resetTransform();
      if (await previewScans(320) && !cancelled() && await previewScans(410) && !cancelled() && await scans(ctx, width)) {
        return {figures, lettering, n, step};
      }
      if (cancelled()) return false;
    }
  }
  return dense ? drawCompact(ctx, url, seed, text, minimum, font) : false;
}

