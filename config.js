/* ─────────────────────────────────────────────────────────────
   EVERYTHING YOU ARE LIKELY TO CHANGE IS IN THIS FILE.

   To use your own videos or images: put the file in /media and
   write its path here, e.g.  haldi: 'media/haldi.mp4'
   Leave '' to keep the built-in animated artwork.
   ───────────────────────────────────────────────────────────── */
window.INVITE = {
  media: {
    courtyard: '',   // what guests see as they walk out of the last arch (portrait or landscape)
    cutout:    'media/couple-cutout.png',   // your own illustration of the couple, transparent PNG or WebP. Empty = the drawn, animated couple
    couple:    '',   // fill this to replace that window with a plain photo or video
    ganpati:   '',   // the six windows (portrait 3:4 works best)
    haldi:     '',
    sangeet:   '',
    nikasi:    '',
    blessings: '',
    lagna:     '',
    music:     'media/music.mp3'    // '' = the built-in tanpura and santoor
  },

  whatsapp: '919826339776',   // receives guests' wishes, country code first, no +

  events: [
    { key:'ganpati',   day:'Saturday, 23 January 2027', at: 8.75, title:'Ganpati Poojan and Chaak',
      note:'Good things begin with Ganpati ji. Join us for the morning poojan.' },
    { key:'haldi',     day:'Saturday, 23 January 2027', at:13,    title:'Haldi',
      note:'Wear something you won’t mind turning yellow.' },
    { key:'sangeet',   day:'Saturday, 23 January 2027', at:19,    title:'Mahila Sangeet',
      note:'The ladies have the floor tonight. Bring your dancing feet.' },
    { key:'nikasi',    day:'Sunday, 24 January 2027',   at: 9,    title:'Var Nikasi',
      note:'Safa tied, spirits high. Walk with the groom as he sets out for his bride.' },
    { key:'blessings', day:'Sunday, 24 January 2027',   at:11,    title:'Blessings and Wedding Feast', onwards:true,
      note:'Bless the couple, then stay for a long, happy lunch with us.' },
    { key:'lagna',     day:'Sunday, 24 January 2027',   at:13.5,  title:'Shubh Lagna',
      note:'The big moment. Be there when they say yes to forever.' }
  ]
};
