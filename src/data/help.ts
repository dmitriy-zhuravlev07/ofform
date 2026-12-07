/* Everything the help page says. The search looks in here too */

export type Faq = { q: string; a: string };
export type Topic = { id: string; title: string; lead: string; faq: Faq[]; words: string };

export const EMAIL = "hello@ofform.example";

export const TOPICS: Topic[] = [
  {
    id: "shipping",
    title: "Shipping",
    lead: "Everything leaves the studio within two working days, with a tracking number in the letter.",
    words: "delivery courier track tracking customs duties parcel country worldwide express",
    faq: [
      { q: "Do I pay customs or duties?", a: "No. They are in the price you see, there is nothing to pay at the door." },
      { q: "Where is my parcel?", a: "The tracking link is in the shipping letter, and on the page of the order in your account. It wakes up a few hours after the parcel leaves." },
      { q: "Can I change the address after paying?", a: "Until the order is packed, yes. Write to us with the order number and the new address." },
      { q: "It is late, what now?", a: "If nothing has moved for five working days, write to us. We look for the parcel ourselves, and after ten days we send a new one or return the money." },
      { q: "Where do you not ship?", a: "The list of countries at the checkout is complete. If yours is missing, write to us, sometimes we find a way." },
    ],
  },
  {
    id: "returns",
    title: "Returns",
    lead: "30 days from delivery, unworn and with the label on. The way back is on us.",
    words: "refund exchange money back send return broken defect wrong size",
    faq: [
      { q: "When do I get the money?", a: "Within five working days after the parcel reaches us, to the card or account you paid with." },
      { q: "Can I swap the size?", a: "Yes. Write the new size in the return message, it leaves as soon as the old piece is on its way back." },
      { q: "Can I return a piece with my own print?", a: "No, it was made for you alone. If we made a mistake in it, we print it again or return the money." },
      { q: "It came damaged", a: "Send us a photo within 30 days. You keep the piece or bin it, we send a new one." },
      { q: "I lost the return label", a: "Write to us with the order number, a new one comes in an hour." },
    ],
  },
  {
    id: "sizes",
    title: "Sizes",
    lead: "Every piece is measured flat. Put one you like on the table and compare.",
    words: "size guide chart measure fit waist chest length centimetres inches small large",
    faq: [
      { q: "I am between two sizes", a: "Tops are cut wide, so take the smaller one. Thermal and panel tops sit close, take the larger. Trousers go by the waist in inches." },
      { q: "Do things shrink?", a: "Cotton gives up to 2% after the first wash, and it is already counted in the chart. Nylon and knit do not change." },
      { q: "What does the model wear?", a: "Height and size of the model are under the sizes of every piece." },
    ],
  },
  {
    id: "payment",
    title: "Payment",
    lead: "Card, PayPal or Apple Pay, in US dollars. The price you see includes taxes and duties.",
    words: "card paypal apple pay declined promo code discount currency dollars invoice",
    faq: [
      { q: "My payment was declined", a: "Nothing was charged and the bag is still there. Check the balance and the limit for online payments, or pay another way." },
      { q: "Where do I enter a promo code?", a: "In the bag or at the checkout, under Promo code. One code for an order." },
      { q: "In which currency do I pay?", a: "In US dollars. Your bank converts it at its own rate." },
      { q: "Do you take invoices for companies?", a: "From ten printed pieces, yes. Write to us with the company details." },
    ],
  },
  {
    id: "print",
    title: "Print studio",
    lead: "Your picture or text on a blank, from one piece. Ready in five working days.",
    words: "custom print embroidery dtf design file upload png svg blank volume own logo",
    faq: [
      { q: "Which file is best?", a: "A PNG with a transparent background, 2000 pixels or wider. SVG is better still. The studio warns you when a picture is too small for its size." },
      { q: "Where are my designs kept?", a: "In this browser, under Designs in the account. Clearing the browser clears them too." },
      { q: "How much is a run?", a: "10% off from ten pieces, 15% from twenty-five, 20% from fifty. Sizes of one design mix freely." },
      { q: "What will you not print?", a: "Work that is not yours, and anything that calls for harm." },
    ],
  },
];

export const SHIPPING_TABLE = [
  { name: "Standard", time: "3 to 8 working days", price: "$14, free from $200" },
  { name: "Express", time: "2 to 3 working days", price: "$28" },
];

export const RETURN_STEPS = [
  { title: "Open the order", text: "In your account, press Return something and say which piece. As a guest, use the form below." },
  { title: "Pack it", text: "The label is in the box the order came in. Any box will do." },
  { title: "Drop it off", text: "At any point of the courier on the label. Keep the receipt." },
  { title: "Get the money", text: "Within five working days after it reaches us." },
];
