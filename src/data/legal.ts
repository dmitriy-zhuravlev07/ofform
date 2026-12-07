export type Block = { id: string; title: string; text: string[]; list?: string[] };
export type Legal = { title: string; lead: string; blocks: Block[] };

/* Written for what the site really does: it is a demo without a server of its own */
export const LEGAL: Record<string, Legal> = {
  terms: {
    title: "Terms",
    lead: "OFFORM is a portfolio project. The shop works, the trade does not: nothing here is for sale.",
    blocks: [
      { id: "demo", title: "What this is", text: ["A demonstration of a shop. The brand, the pieces, the prices and the people in the letters are made up. Placing an order creates no contract and no obligation for you or for us."] },
      { id: "orders", title: "Orders and payment", text: ["The checkout ends with a thank-you page and nothing else. No money is taken and no parcel is sent.", "The card in the form is a published test number. Please do not enter real card details anywhere on this site, there is no field that asks for them."] },
      { id: "prices", title: "Prices and promo codes", text: ["Prices are in US dollars and exist to make the bag add up. Promo codes work inside the demo only."] },
      { id: "prints", title: "Your prints", text: ["Pictures you add in the print studio stay yours. They are drawn in your browser and are not sent anywhere.", "Please add only what you have the right to use, even though nobody else will see it."] },
      { id: "account", title: "Account", text: ["Any email and any password of eight characters open a sample account. It is gone when you close the tab. Please do not use a real password."] },
      { id: "images", title: "Pictures and names", text: ["Photos of models and pieces are generated. Any likeness to real people, garments or brands is accidental.", "The OFFORM mark, texts and design belong to the author of the project."] },
      { id: "warranty", title: "No promises", text: ["The site is shown as it is. It may change, lose what your browser keeps for it, or go offline without notice."] },
    ],
  },
  privacy: {
    title: "Privacy",
    lead: "There is no server that collects anything, no analytics and no cookies. What you type stays in your browser.",
    blocks: [
      {
        id: "kept",
        title: "What is kept",
        text: ["Until you clear it, your browser remembers:"],
        list: ["the bag and the promo code", "the wishlist, the sizes you picked and the pieces you looked at", "designs and the pictures in them", "your last searches and the layout of the shop"],
      },
      {
        id: "tab",
        title: "Until the tab is closed",
        text: ["These live in the session of one tab and go away with it:"],
        list: ["the sample account: name, email, phone, addresses", "orders placed in the demo", "what you typed at the checkout"],
      },
      { id: "never", title: "What is never kept", text: ["Passwords. They are checked for length and forgotten at once. Card details, because they are never asked for."] },
      { id: "sent", title: "What is sent", text: ["Nothing. Forms that look like they send something, such as the newsletter or the contact form, only show what a real shop would answer.", "The Share button opens Telegram, WhatsApp, X or your mail with the address of the page. From there on their rules apply."] },
      { id: "cookies", title: "Cookies", text: ["There are none, so there is no banner to close."] },
      { id: "wipe", title: "How to wipe it", text: ["Open Details in the account and press Wipe everything, or clear the data of this site in the browser."] },
    ],
  },
};
