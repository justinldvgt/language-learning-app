/**
 * The tutor scenes of the Swedish course: conversations at work (part of Business Swedish), levels B1 and B2.
 * Same rules as in scenarios.ts, but `sv` is what is said and `en` the meaning.
 * Add new tutor words to glossarySwedish.ts. Never change an id: finished scenes are saved with it,
 * and the steps of Business Swedish (app/path/steps.ts) use it.
 */
import { both } from "../../core/i18n/both.ts";
import type { Scenario } from "./scenarios.ts";

export const SWEDISH_SCENARIOS: Scenario[] = [
  {
    id: "job-interview",
    icon: "🤝",
    title: both("A job interview", "Ein Vorstellungsgespräch"),
    level: "B1",
    role: both("Karin, a manager who is interviewing you for a job in Gothenburg", "Karin, eine Chefin in Göteborg, bei der du dich bewirbst"),
    goal: both("Introduce yourself, name a strength and a weakness, and talk about salary.", "Stell dich vor, nenne eine Stärke und eine Schwäche und sprich über das Gehalt."),
    steps: [
      {
        id: "welcome",
        tutor: { sv: "Hej och välkommen! Jag heter Karin. Var det lätt att hitta hit?", en: "Hi and welcome! My name is Karin. Was it easy to find your way here?" },
        replies: [
          { sv: "Ja, det var inga problem.", en: "Yes, it was no problem.", reaction: { sv: "Vad bra!", en: "Good!" } },
          { sv: "Ja, tack för att jag fick komma.", en: "Yes, thank you for inviting me.", reaction: { sv: "Det är roligt att du är här.", en: "It's nice to have you here." } },
          { sv: "Jag gick lite vilse, men nu är jag här.", en: "I got a little lost, but now I'm here.", reaction: { sv: "Ingen fara, du är i god tid.", en: "No worries, you're in good time." } },
        ],
      },
      {
        id: "about-you",
        tutor: { sv: "Kan du berätta lite om dig själv?", en: "Can you tell me a little about yourself?" },
        replies: [
          {
            sv: "Just nu arbetar jag som ___.",
            en: "Right now I work as ___.",
            fill: [
              { sv: "projektledare", en: "a project manager" },
              { sv: "utvecklare", en: "a developer" },
              { sv: "säljare", en: "a salesperson" },
            ],
            reaction: { sv: "Det låter intressant.", en: "That sounds interesting." },
          },
          {
            sv: "Jag har en examen i ___.",
            en: "I have a degree in ___.",
            fill: [
              { sv: "ekonomi", en: "economics" },
              { sv: "datavetenskap", en: "computer science" },
              { sv: "marknadsföring", en: "marketing" },
            ],
            reaction: { sv: "Det har vi stor nytta av.", en: "That is very useful for us." },
          },
          { sv: "Jag har flera års erfarenhet av kundservice.", en: "I have several years of experience in customer service.", reaction: { sv: "Det har vi stor nytta av.", en: "That is very useful for us." } },
        ],
      },
      {
        id: "why",
        tutor: { sv: "Varför har du sökt den här tjänsten?", en: "Why did you apply for this position?" },
        replies: [
          { sv: "Jag vill utvecklas och ta mer ansvar.", en: "I want to grow and take on more responsibility.", reaction: { sv: "Det kan du göra hos oss.", en: "You can do that here with us." } },
          {
            sv: "Jag är intresserad av ___.",
            en: "I'm interested in ___.",
            fill: [
              { sv: "branschen", en: "the industry" },
              { sv: "hållbarhet", en: "sustainability" },
              { sv: "ert företag", en: "your company" },
            ],
            reaction: { sv: "Vad roligt att höra.", en: "That's nice to hear." },
          },
          { sv: "Jag tror att min erfarenhet passar bra här.", en: "I think my experience is a good fit here.", reaction: { sv: "Ja, det tror jag också.", en: "Yes, I think so too." } },
        ],
      },
      {
        id: "strength",
        tutor: { sv: "Vilken är din största styrka?", en: "What is your greatest strength?" },
        replies: [
          {
            sv: "Jag är bra på att ___.",
            en: "I'm good at ___.",
            fill: [
              { sv: "lösa problem", en: "solving problems" },
              { sv: "samarbeta med andra", en: "working with others" },
              { sv: "förklara svåra saker", en: "explaining difficult things" },
            ],
            reaction: { sv: "Det är viktigt för oss.", en: "That's important to us." },
          },
          { sv: "Jag är noggrann och självständig.", en: "I'm thorough and independent.", reaction: { sv: "Det är viktiga egenskaper.", en: "Those are important qualities." } },
          { sv: "Jag är lugn även när det är stressigt.", en: "I stay calm even when things are stressful.", reaction: { sv: "Det behövs ibland!", en: "That's needed sometimes!" } },
        ],
      },
      {
        id: "weakness",
        tutor: { sv: "Och vad vill du bli bättre på?", en: "And what do you want to get better at?" },
        replies: [
          { sv: "Jag har svårt att säga nej, men jag jobbar på det.", en: "I find it hard to say no, but I'm working on it.", reaction: { sv: "Det känner jag igen!", en: "I know that feeling!" } },
          { sv: "Min svenska är inte perfekt, men den blir bättre hela tiden.", en: "My Swedish isn't perfect, but it's getting better all the time.", reaction: { sv: "Jag tycker att du pratar mycket bra.", en: "I think you speak very well." } },
          {
            sv: "Ibland är jag lite för ___.",
            en: "Sometimes I'm a little too ___.",
            fill: [
              { sv: "otålig", en: "impatient" },
              { sv: "självkritisk", en: "self-critical" },
            ],
            reaction: { sv: "Tack för ett ärligt svar.", en: "Thank you for an honest answer." },
          },
        ],
      },
      {
        id: "salary",
        tutor: { sv: "Vilket löneanspråk har du?", en: "What salary do you expect?" },
        replies: [
          {
            sv: "Mitt löneanspråk är ___ kronor i månaden.",
            en: "My salary expectation is ___ kronor a month.",
            fill: [
              { sv: "38 000", en: "38,000" },
              { sv: "42 000", en: "42,000" },
              { sv: "46 000", en: "46,000" },
            ],
            reaction: { sv: "Tack, då vet jag det.", en: "Thank you, that's good to know." },
          },
          { sv: "Vad brukar ni betala för en sådan tjänst?", en: "What do you usually pay for a position like this?", reaction: { sv: "Det beror på erfarenheten.", en: "It depends on the experience." } },
          { sv: "Det diskuterar jag gärna senare.", en: "I'd be happy to discuss that later.", reaction: { sv: "Det går bra.", en: "That's fine." } },
        ],
      },
      {
        id: "questions",
        tutor: { sv: "Har du några frågor till mig?", en: "Do you have any questions for me?" },
        replies: [
          { sv: "När kan jag räkna med ett besked?", en: "When can I expect an answer?", reaction: { sv: "Vi hör av oss inom två veckor.", en: "We'll get in touch within two weeks." } },
          { sv: "Hur ser en vanlig arbetsdag ut?", en: "What does a normal working day look like?", reaction: { sv: "Vi börjar med ett kort möte, och sedan arbetar alla ganska fritt.", en: "We start with a short meeting, and then everyone works quite freely." } },
          { sv: "Hur många är ni i teamet?", en: "How many of you are there in the team?", reaction: { sv: "Vi är åtta personer.", en: "There are eight of us." } },
        ],
      },
      {
        id: "bye",
        tutor: { sv: "Tack för att du kom hit i dag!", en: "Thank you for coming here today!" },
        replies: [
          { sv: "Tack själv, det var trevligt att träffas!", en: "Thank you too, it was nice to meet you!", reaction: { sv: "Detsamma, hej då!", en: "You too, goodbye!" }, next: "end" },
          { sv: "Tack, jag ser fram emot ert besked.", en: "Thank you, I look forward to your answer.", reaction: { sv: "Vi hörs snart, hej då!", en: "Talk to you soon, goodbye!" }, next: "end" },
        ],
      },
    ],
  },
  {
    id: "customer-call",
    icon: "📞",
    title: both("A customer calls", "Ein Kunde ruft an"),
    level: "B1",
    role: both("Johan, a customer who is calling your company", "Johan, ein Kunde, der deine Firma anruft"),
    goal: both("Take a call, ask for details and promise to call back.", "Nimm einen Anruf an, frag nach Details und versprich einen Rückruf."),
    steps: [
      {
        id: "answer",
        tutor: { sv: "Hej, jag heter Johan Lind. Har jag kommit till kundtjänst?", en: "Hi, my name is Johan Lind. Have I reached customer service?" },
        replies: [
          { sv: "Ja, det stämmer. Vad kan jag hjälpa dig med?", en: "Yes, that's right. How can I help you?", reaction: { sv: "Bra!", en: "Good!" } },
          { sv: "Hej Johan! Vad gäller det?", en: "Hi Johan! What is it about?" },
          { sv: "Ja, du pratar med ___.", en: "Yes, you're speaking with ___.", reaction: { sv: "Hej, {fill}!", en: "Hi, {fill}!" } },
        ],
      },
      {
        id: "problem",
        tutor: { sv: "Jag tror att det är fel pris på min faktura.", en: "I think there is a wrong price on my invoice." },
        replies: [
          { sv: "Jag ber om ursäkt för det.", en: "I apologize for that.", reaction: { sv: "Det är okej, sådant händer.", en: "It's okay, these things happen." } },
          { sv: "Vad tråkigt! Jag ska titta på det.", en: "I'm sorry to hear that! I'll look into it.", reaction: { sv: "Tack, det är snällt.", en: "Thank you, that's kind." } },
          { sv: "Vilket pris hade ni kommit överens om?", en: "Which price had you agreed on?", reaction: { sv: "Vi hade sagt 900 kronor, men här står det 1 200.", en: "We had said 900 kronor, but it says 1,200 here." } },
        ],
      },
      {
        id: "details",
        tutor: { sv: "Vilka uppgifter behöver du från mig?", en: "What details do you need from me?" },
        replies: [
          { sv: "Kan jag få ditt kundnummer?", en: "Can I have your customer number?", reaction: { sv: "Javisst, det är 4812.", en: "Of course, it's 4812." } },
          { sv: "Vilket nummer har fakturan?", en: "What is the number of the invoice?", reaction: { sv: "Ett ögonblick … det är 2057.", en: "One moment … it's 2057." } },
          { sv: "Skulle du kunna mejla fakturan till mig?", en: "Could you email me the invoice?", reaction: { sv: "Ja, jag skickar den direkt.", en: "Yes, I'll send it right away." } },
        ],
      },
      {
        id: "how-long",
        tutor: { sv: "Hur lång tid tar det att rätta felet?", en: "How long does it take to correct the mistake?" },
        replies: [
          {
            sv: "Det tar ___.",
            en: "It takes ___.",
            fill: [
              { sv: "ett par dagar", en: "a couple of days" },
              { sv: "ungefär en timme", en: "about an hour" },
              { sv: "högst en vecka", en: "a week at most" },
            ],
            reaction: { sv: "Det låter bra.", en: "That sounds good." },
          },
          { sv: "Jag måste prata med en kollega först.", en: "I have to talk to a colleague first.", reaction: { sv: "Jag förstår.", en: "I understand." } },
          { sv: "Det kan jag tyvärr inte svara på just nu.", en: "Unfortunately I can't answer that right now.", reaction: { sv: "Okej, jag förstår.", en: "Okay, I understand." } },
        ],
      },
      {
        id: "call-back",
        tutor: { sv: "Kan du ringa tillbaka när det är klart?", en: "Can you call back when it's done?" },
        replies: [
          {
            sv: "Självklart, jag ringer dig ___.",
            en: "Of course, I'll call you ___.",
            fill: [
              { sv: "i eftermiddag", en: "this afternoon" },
              { sv: "i morgon förmiddag", en: "tomorrow morning" },
              { sv: "på fredag", en: "on Friday" },
            ],
            reaction: { sv: "Perfekt, det passar bra.", en: "Perfect, that suits me." },
          },
          { sv: "Vilket nummer når jag dig på?", en: "What number can I reach you on?", reaction: { sv: "Samma nummer som jag ringer från nu.", en: "The same number I'm calling from now." } },
          { sv: "Jag kan mejla dig i stället.", en: "I can email you instead.", reaction: { sv: "Ja, det går också bra.", en: "Yes, that's fine too." } },
        ],
      },
      {
        id: "bye",
        tutor: { sv: "Då var det inget mer. Tack för hjälpen!", en: "Then there was nothing else. Thanks for your help!" },
        replies: [
          { sv: "Tack för att du ringde. Ha en bra dag!", en: "Thank you for calling. Have a nice day!", reaction: { sv: "Tack detsamma, hej då!", en: "Thanks, you too, goodbye!" }, next: "end" },
          { sv: "Ingen orsak. Hör av dig om det är något mer.", en: "You're welcome. Get in touch if there's anything else.", reaction: { sv: "Det gör jag, hej då!", en: "I will, goodbye!" }, next: "end" },
        ],
      },
    ],
  },
  {
    id: "team-meeting",
    icon: "📅",
    title: both("A team meeting", "Eine Teambesprechung"),
    level: "B2",
    role: both("Sara, the project manager in your team", "Sara, die Projektleiterin in deinem Team"),
    goal: both("Report on your work, give your opinion politely and agree on who does what.", "Berichte über deine Arbeit, sag höflich deine Meinung und klär, wer was macht."),
    steps: [
      {
        id: "agenda",
        tutor: { sv: "Då börjar vi. Har du hunnit läsa dagordningen?", en: "Let's start. Have you had time to read the agenda?" },
        replies: [
          { sv: "Ja, jag har läst den.", en: "Yes, I've read it.", reaction: { sv: "Toppen!", en: "Great!" } },
          { sv: "Nej, det har jag tyvärr inte hunnit.", en: "No, unfortunately I haven't had time.", reaction: { sv: "Ingen fara, vi tar en punkt i taget.", en: "No worries, we'll take one item at a time." } },
          { sv: "Ja, men jag skulle vilja lägga till en punkt.", en: "Yes, but I would like to add an item.", reaction: { sv: "Absolut, den tar vi sist.", en: "Absolutely, we'll take that one last." } },
        ],
      },
      {
        id: "status",
        tutor: { sv: "Hur går det med din del av projektet?", en: "How is your part of the project going?" },
        replies: [
          { sv: "Det går enligt planen.", en: "It's going according to plan.", reaction: { sv: "Vad skönt att höra.", en: "That's good to hear." } },
          { sv: "Jag ligger lite efter, men jag hinner.", en: "I'm a bit behind, but I'll make it.", reaction: { sv: "Säg till om du behöver hjälp.", en: "Let me know if you need help." } },
          {
            sv: "Jag väntar fortfarande på ___.",
            en: "I'm still waiting for ___.",
            fill: [
              { sv: "ett svar från kunden", en: "an answer from the customer" },
              { sv: "siffrorna", en: "the numbers" },
              { sv: "ett beslut", en: "a decision" },
            ],
            reaction: { sv: "Säg till om du behöver hjälp.", en: "Let me know if you need help." },
          },
        ],
      },
      {
        id: "proposal",
        tutor: { sv: "Jag föreslår att vi skjuter upp starten en vecka. Vad tycker du?", en: "I suggest that we postpone the start by a week. What do you think?" },
        replies: [
          { sv: "Jag håller med, vi behöver mer tid.", en: "I agree, we need more time.", reaction: { sv: "Precis så tänker jag också.", en: "That's exactly what I think too." } },
          { sv: "Jag förstår hur du tänker, men kunden väntar redan.", en: "I see what you mean, but the customer is already waiting.", reaction: { sv: "Det har du rätt i.", en: "You're right about that." } },
          { sv: "Jag är osäker. Vad skulle det kosta?", en: "I'm not sure. What would it cost?", reaction: { sv: "Inte så mycket, men vi förlorar lite tid.", en: "Not that much, but we lose a little time." } },
        ],
      },
      {
        id: "solution",
        tutor: { sv: "Hur hittar vi en lösning som fungerar för alla?", en: "How do we find a solution that works for everyone?" },
        replies: [
          { sv: "Vi skulle kunna börja med en mindre del.", en: "We could start with a smaller part.", reaction: { sv: "Det är ett bra förslag.", en: "That's a good suggestion." } },
          {
            sv: "Vad sägs om att ___?",
            en: "How about ___?",
            fill: [
              { sv: "fråga kunden först", en: "asking the customer first" },
              { sv: "dela upp arbetet", en: "dividing up the work" },
              { sv: "ta in en person till", en: "bringing in one more person" },
            ],
            reaction: { sv: "Det är ett bra förslag.", en: "That's a good suggestion." },
          },
          { sv: "Jag tycker att vi ska höra vad de andra säger.", en: "I think we should hear what the others say.", reaction: { sv: "Ja, det är viktigt att alla får säga vad de tycker.", en: "Yes, it's important that everyone gets to say what they think." } },
        ],
      },
      {
        id: "who",
        tutor: { sv: "Vem kan ta ansvar för det?", en: "Who can take responsibility for that?" },
        replies: [
          { sv: "Det kan jag göra.", en: "I can do that.", reaction: { sv: "Tack, vad bra!", en: "Thank you, great!" } },
          { sv: "Jag gör det gärna om någon hjälper mig.", en: "I'm happy to do it if someone helps me.", reaction: { sv: "Jag hjälper dig.", en: "I'll help you." } },
          { sv: "Jag har tyvärr för mycket att göra den här veckan.", en: "Unfortunately I have too much to do this week.", reaction: { sv: "Okej, då börjar jag, så tar du över sedan.", en: "Okay, then I'll start, and you take over afterwards." } },
        ],
      },
      {
        id: "deadline",
        tutor: { sv: "När kan det vara klart?", en: "When can it be finished?" },
        replies: [
          {
            sv: "Det är klart senast ___.",
            en: "It will be finished by ___ at the latest.",
            fill: [
              { sv: "på fredag", en: "Friday" },
              { sv: "nästa onsdag", en: "next Wednesday" },
              { sv: "i slutet av månaden", en: "the end of the month" },
            ],
            reaction: { sv: "Perfekt, det skriver jag upp.", en: "Perfect, I'll write that down." },
          },
          { sv: "Jag återkommer med ett datum i morgon.", en: "I'll get back to you with a date tomorrow.", reaction: { sv: "Det blir bra.", en: "That will be fine." } },
        ],
      },
      {
        id: "bye",
        tutor: { sv: "Då är vi klara. Jag skickar protokollet i eftermiddag.", en: "Then we're done. I'll send the minutes this afternoon." },
        replies: [
          { sv: "Tack för ett bra möte!", en: "Thank you for a good meeting!", reaction: { sv: "Tack själv!", en: "Thank you!" }, next: "end" },
          { sv: "Tack! Kan du skicka det till mina kollegor också?", en: "Thanks! Can you send it to my colleagues too?", reaction: { sv: "Javisst, det gör jag.", en: "Of course, I will." }, next: "end" },
        ],
      },
    ],
  },
  {
    id: "contract",
    icon: "📝",
    title: both("Talk about your contract", "Über deinen Vertrag sprechen"),
    level: "B2",
    role: both("Anders from the human resources department of your new company", "Anders aus der Personalabteilung deiner neuen Firma"),
    goal: both("Ask about notice period, vacation and overtime before you sign.", "Frag nach Kündigungsfrist, Urlaub und Überstunden, bevor du unterschreibst."),
    steps: [
      {
        id: "offer",
        tutor: { sv: "Grattis, vi vill gärna anställa dig! Här är anställningsavtalet.", en: "Congratulations, we would like to hire you! Here is the employment contract." },
        replies: [
          { sv: "Tack så mycket, vad roligt!", en: "Thank you very much, how nice!", reaction: { sv: "Vi är också glada.", en: "We're happy too." } },
          { sv: "Tack! Får jag läsa igenom det först?", en: "Thank you! May I read through it first?", reaction: { sv: "Självklart, ta den tid du behöver.", en: "Of course, take the time you need." } },
        ],
      },
      {
        id: "questions",
        tutor: { sv: "Är det något du undrar över?", en: "Is there anything you're wondering about?" },
        replies: [
          { sv: "Hur lång är uppsägningstiden?", en: "How long is the notice period?", reaction: { sv: "Den är tre månader.", en: "It's three months." } },
          { sv: "Har ni kollektivavtal?", en: "Do you have a collective agreement?", reaction: { sv: "Ja, det har vi, och du får tjänstepension.", en: "Yes, we do, and you get an occupational pension." } },
          { sv: "Hur många semesterdagar får jag?", en: "How many vacation days do I get?", reaction: { sv: "Du får 30 dagar om året.", en: "You get 30 days a year." } },
        ],
      },
      {
        id: "hours",
        tutor: { sv: "Vi har flexibla arbetstider. Vill du veta mer om dem?", en: "We have flexible working hours. Do you want to know more about them?" },
        replies: [
          { sv: "Ja, får man betalt för övertid?", en: "Yes, do you get paid for overtime?", reaction: { sv: "Ja, eller så är du ledig en annan dag.", en: "Yes, or you take another day off." } },
          { sv: "Kan jag arbeta hemifrån ibland?", en: "Can I work from home sometimes?", reaction: { sv: "Ja, två dagar i veckan.", en: "Yes, two days a week." } },
          { sv: "Nej tack, det räcker så.", en: "No thank you, that's enough.", reaction: { sv: "Bra!", en: "Good!" } },
        ],
      },
      {
        id: "wellness",
        tutor: { sv: "Du får också ett friskvårdsbidrag. Brukar du träna?", en: "You also get a wellness allowance. Do you usually exercise?" },
        replies: [
          {
            sv: "Ja, jag brukar ___.",
            en: "Yes, I usually ___.",
            fill: [
              { sv: "gå på gym", en: "go to the gym" },
              { sv: "simma", en: "swim" },
              { sv: "springa", en: "run" },
            ],
            reaction: { sv: "Då passar det perfekt.", en: "Then it's a perfect fit." },
          },
          { sv: "Inte så ofta, men nu börjar jag kanske.", en: "Not that often, but maybe I'll start now.", reaction: { sv: "Det hoppas jag!", en: "I hope so!" } },
          { sv: "Vad kan man använda bidraget till?", en: "What can you use the allowance for?", reaction: { sv: "Till exempel till ett gymkort eller massage.", en: "For a gym membership or a massage, for example." } },
        ],
      },
      {
        id: "start",
        tutor: { sv: "När skulle du kunna börja?", en: "When could you start?" },
        replies: [
          {
            sv: "Jag kan börja ___.",
            en: "I can start ___.",
            fill: [
              { sv: "nästa månad", en: "next month" },
              { sv: "den 1 mars", en: "on March 1" },
              { sv: "direkt", en: "right away" },
            ],
            reaction: { sv: "Utmärkt!", en: "Excellent!" },
          },
          { sv: "Jag har tre månaders uppsägningstid.", en: "I have three months' notice.", reaction: { sv: "Det är inget problem, vi väntar gärna.", en: "That's no problem, we're happy to wait." } },
        ],
      },
      {
        id: "sign",
        tutor: { sv: "Vill du skriva under nu, eller vill du tänka på saken?", en: "Do you want to sign now, or do you want to think about it?" },
        replies: [
          { sv: "Jag skriver gärna under nu.", en: "I'm happy to sign now.", reaction: { sv: "Välkommen till oss!", en: "Welcome to our company!" }, next: "end" },
          { sv: "Jag skulle vilja tänka på saken till i morgon.", en: "I would like to think about it until tomorrow.", reaction: { sv: "Det är helt okej. Vi hörs i morgon!", en: "That's perfectly okay. Talk to you tomorrow!" }, next: "end" },
          { sv: "Kan du mejla avtalet till mig?", en: "Can you email me the contract?", reaction: { sv: "Javisst. Hör av dig när du har bestämt dig!", en: "Of course. Get in touch when you've decided!" }, next: "end" },
        ],
      },
    ],
  },
  {
    id: "fika",
    icon: "☕",
    title: both("Small talk at fika", "Small Talk bei der Fika"),
    level: "B1",
    role: both("Lena, a colleague at your new job", "Lena, eine Kollegin in deinem neuen Job"),
    goal: both("Chat about the weekend, your free time and life in Sweden.", "Plaudere über das Wochenende, deine Freizeit und das Leben in Schweden."),
    steps: [
      {
        id: "coffee",
        tutor: { sv: "Hej! Kom och sätt dig. Vill du ha kaffe?", en: "Hi! Come and sit down. Would you like some coffee?" },
        replies: [
          { sv: "Ja tack, gärna!", en: "Yes please, I'd love some!", reaction: { sv: "Varsågod! Det finns bullar också.", en: "Here you go! There are buns too." } },
          { sv: "Ja tack, med lite mjölk.", en: "Yes please, with a little milk.", reaction: { sv: "Varsågod!", en: "Here you go!" } },
          { sv: "Nej tack, jag dricker hellre te.", en: "No thank you, I prefer tea.", reaction: { sv: "Visst, det finns te också.", en: "Sure, there's tea too." } },
        ],
      },
      {
        id: "weekend",
        tutor: { sv: "Gjorde du något roligt i helgen?", en: "Did you do anything fun at the weekend?" },
        replies: [
          {
            sv: "Ja, jag ___.",
            en: "Yes, I ___.",
            fill: [
              { sv: "träffade några vänner", en: "met some friends" },
              { sv: "var ute i skogen", en: "was out in the forest" },
              { sv: "gick på bio", en: "went to the movies" },
            ],
            reaction: { sv: "Vad mysigt!", en: "How nice!" },
          },
          { sv: "Nej, jag tog det mest lugnt.", en: "No, I mostly took it easy.", reaction: { sv: "Det behöver man också ibland.", en: "You need that sometimes too." } },
        ],
      },
      {
        id: "sweden",
        tutor: { sv: "Hur trivs du i Sverige?", en: "How do you like it in Sweden?" },
        replies: [
          { sv: "Jag trivs jättebra här.", en: "I really like it here.", reaction: { sv: "Vad roligt att höra!", en: "That's nice to hear!" } },
          {
            sv: "Bra, men jag saknar ___.",
            en: "It's good, but I miss ___.",
            fill: [
              { sv: "min familj", en: "my family" },
              { sv: "mina vänner", en: "my friends" },
              { sv: "solen", en: "the sun" },
            ],
            reaction: { sv: "Det förstår jag.", en: "I understand that." },
          },
          { sv: "Bra, men det är svårt att lära känna folk.", en: "It's good, but it's hard to get to know people.", reaction: { sv: "Ja, vi svenskar är lite blyga i början.", en: "Yes, we Swedes are a bit shy at first." } },
        ],
      },
      {
        id: "free-time",
        tutor: { sv: "Vad brukar du göra på fritiden?", en: "What do you usually do in your free time?" },
        replies: [
          {
            sv: "Jag tycker om att ___.",
            en: "I like ___.",
            fill: [
              { sv: "laga mat", en: "cooking" },
              { sv: "läsa", en: "reading" },
              { sv: "spela fotboll", en: "playing soccer" },
            ],
            reaction: { sv: "Det gör jag också!", en: "So do I!" },
          },
          { sv: "Jag lär mig svenska nästan varje dag.", en: "I study Swedish almost every day.", reaction: { sv: "Det hörs, du pratar jättebra!", en: "I can hear that, you speak really well!" } },
          { sv: "Just nu har jag inte så mycket fritid.", en: "Right now I don't have that much free time.", reaction: { sv: "Nej, det är mycket när man är ny.", en: "No, it's a lot when you're new." } },
        ],
      },
      {
        id: "after-work",
        tutor: { sv: "Vi ska äta middag tillsammans på fredag. Vill du följa med?", en: "We're having dinner together on Friday. Do you want to come along?" },
        replies: [
          { sv: "Ja, gärna! Vilken tid?", en: "Yes, I'd love to! What time?", reaction: { sv: "Klockan sex, direkt efter jobbet.", en: "At six, right after work." } },
          { sv: "Vad snällt, men jag kan tyvärr inte på fredag.", en: "That's kind, but unfortunately I can't on Friday.", reaction: { sv: "Vad synd! Du får följa med nästa gång.", en: "What a pity! You can come along next time." } },
          { sv: "Kanske. Kan jag svara i morgon?", en: "Maybe. Can I tell you tomorrow?", reaction: { sv: "Absolut, det går bra.", en: "Absolutely, that's fine." } },
        ],
      },
      {
        id: "bye",
        tutor: { sv: "Oj, vad tiden går! Nu måste jag jobba igen.", en: "Oh, how time flies! Now I have to get back to work." },
        replies: [
          { sv: "Jag också. Det var trevligt att prata med dig!", en: "Me too. It was nice talking to you!", reaction: { sv: "Detsamma!", en: "You too!" }, next: "end" },
          { sv: "Tack för kaffet! Vi ses senare.", en: "Thanks for the coffee! See you later.", reaction: { sv: "Ja, vi ses!", en: "Yes, see you!" }, next: "end" },
        ],
      },
    ],
  },
  {
    id: "call-in-sick",
    icon: "🤒",
    title: both("Call in sick", "Sich krankmelden"),
    level: "B1",
    role: both("Maria, your manager, on the phone", "Maria, deine Chefin, am Telefon"),
    goal: both("Say that you can't come to work, for how long, and what has to be done.", "Sag, dass du nicht zur Arbeit kommen kannst, wie lange und was zu tun ist."),
    steps: [
      {
        id: "hello",
        tutor: { sv: "Hej, det är Maria.", en: "Hi, this is Maria." },
        replies: [
          { sv: "Hej Maria, det är ___.", en: "Hi Maria, this is ___.", reaction: { sv: "Hej, {fill}! Du låter trött.", en: "Hi, {fill}! You sound tired." } },
          { sv: "Hej! Jag måste tyvärr sjukanmäla mig i dag.", en: "Hi! Unfortunately I have to call in sick today.", reaction: { sv: "Oj, vad tråkigt.", en: "Oh, I'm sorry to hear that." } },
        ],
      },
      {
        id: "what",
        tutor: { sv: "Vad är det som har hänt?", en: "What has happened?" },
        replies: [
          { sv: "Jag har feber och ont i halsen.", en: "I have a fever and a sore throat.", reaction: { sv: "Stackars dig!", en: "Poor you!" } },
          { sv: "Jag är förkyld och mår inte bra.", en: "I have a cold and don't feel well.", reaction: { sv: "Stackars dig!", en: "Poor you!" } },
          { sv: "Mitt barn är sjukt, så jag måste vabba.", en: "My child is ill, so I have to stay home and look after them.", reaction: { sv: "Jag förstår, familjen går först.", en: "I understand, family comes first." } },
        ],
      },
      {
        id: "how-long",
        tutor: { sv: "Hur länge tror du att du blir borta?", en: "How long do you think you'll be away?" },
        replies: [
          {
            sv: "Jag är nog tillbaka ___.",
            en: "I'll probably be back ___.",
            fill: [
              { sv: "på torsdag", en: "on Thursday" },
              { sv: "i morgon", en: "tomorrow" },
              { sv: "om ett par dagar", en: "in a couple of days" },
            ],
            reaction: { sv: "Okej, det skriver jag upp.", en: "Okay, I'll write that down." },
          },
          { sv: "Jag vet inte än, men jag hör av mig i morgon.", en: "I don't know yet, but I'll get in touch tomorrow.", reaction: { sv: "Det blir bra.", en: "That will be fine." } },
        ],
      },
      {
        id: "work",
        tutor: { sv: "Är det något vi måste göra medan du är borta?", en: "Is there anything we have to do while you're away?" },
        replies: [
          { sv: "Ja, någon måste ställa in mitt möte klockan två.", en: "Yes, someone has to cancel my meeting at two o'clock.", reaction: { sv: "Det ordnar jag.", en: "I'll take care of it." } },
          { sv: "Kan någon svara på mina mejl?", en: "Can someone answer my emails?", reaction: { sv: "Ja, det ordnar jag.", en: "Yes, I'll take care of it." } },
          { sv: "Nej, det kan vänta tills jag är tillbaka.", en: "No, it can wait until I'm back.", reaction: { sv: "Vad skönt!", en: "That's a relief!" } },
        ],
      },
      {
        id: "home",
        tutor: { sv: "Kan du jobba lite hemifrån, eller behöver du vila?", en: "Can you work a little from home, or do you need to rest?" },
        replies: [
          { sv: "Jag behöver vila i dag.", en: "I need to rest today.", reaction: { sv: "Gör det, hälsan är viktigast.", en: "Do that, your health is what matters most." } },
          { sv: "Jag kan nog jobba ett par timmar.", en: "I can probably work for a couple of hours.", reaction: { sv: "Bara om du verkligen orkar!", en: "Only if you really have the energy!" } },
        ],
      },
      {
        id: "bye",
        tutor: { sv: "Då hörs vi. Krya på dig!", en: "Talk to you later, then. Get well soon!" },
        replies: [
          { sv: "Tack, det var snällt!", en: "Thank you, that's kind!", reaction: { sv: "Hej då!", en: "Goodbye!" }, next: "end" },
          { sv: "Tack för hjälpen, hej då!", en: "Thanks for your help, goodbye!", reaction: { sv: "Hej då!", en: "Goodbye!" }, next: "end" },
        ],
      },
    ],
  },
];
