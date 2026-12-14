export const TERMS = [
  {
    title: "1. Circle setup",
    text: "The creator chooses the contribution amount per member, payment interval, number of rounds, and maximum membership. The creator is also a member and counts toward the membership limit. Review these settings before creating the circle.",
  },
  {
    title: "2. Joining and approval",
    text: "Using a circle code sends a request to join; it does not add you automatically. The creator must approve your request while the circle is open. Do not share the code publicly.",
  },
  {
    title: "3. Contributions and payouts",
    text: "For each turn, every member except the designated recipient contributes the agreed amount, and the recipient receives the transfers. Each member is scheduled to receive one payout per round. Your contribution commitment continues after you receive a payout.",
  },
  {
    title: "4. Payout order",
    text: "The payout order is set when the creator starts the full circle and follows the members’ join order. The order cannot be changed after the circle starts.",
  },
  {
    title: "5. Payment schedule and failed transfers",
    text: "The first transfer turn becomes due when the circle starts and is executed by the next daily scheduler run. Later turns follow the payment interval shown in the circle settings. Transfers depend on members having available funds and eligible accounts. If Pool rejects a transfer, the circle is paused and its members are notified. If Pool is temporarily unavailable, the turn can be retried on a later scheduler run. The Trust Circle scheduler does not add a late-payment fee.",
  },
  {
    title: "6. Leaving and changing a circle",
    text: "Before the circle starts, members may leave, and the creator may update the circle, remove members, or close it. After it starts, these changes and exits are unavailable through the Trust Circle service. Members remain responsible for their scheduled contributions.",
  },
  {
    title: "7. Member and platform responsibilities",
    text: "MicroLend coordinates membership, schedules, notifications, and payment requests, but cannot guarantee that every member has sufficient funds or that every transfer will succeed. Members are responsible for reviewing the schedule and resolving payment issues promptly.",
  },
];
