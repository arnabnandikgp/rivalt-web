const feeds = [
  [
    "BTC",
    "4cSM2e6rvbGQUFiJbqytoVMi5GgghSMr8LwVrT9VPSPo",
    "e62df6c8b4a85fe1a67db44dc12de5db330f7ac66b72dc658afedf0f4a415b43",
  ],
  [
    "ETH",
    "42amVS4KgzR9rA28tkVYqVXjq9Qa8dcZQMbH5EYFX6XC",
    "ff61491a931112ddf1bd8147cd1b641375f79f5825126d665480874634fd0ace",
  ],
];
const receiver = "rec5EKMGg6MxZYaMdyBfgwp4d5rB9T1VQH5pJv5LtFJ";

export function decodePrice(account, feed, now) {
  if (account?.owner !== receiver || account.data?.[1] !== "base64")
    throw Error("Unknown price account");
  const data = Buffer.from(account.data[0], "base64");
  // Anchor PriceUpdateV2, followed by authority, Full verification, and PriceFeedMessage.
  if (
    data.length < 133 ||
    data.subarray(0, 8).toString("hex") !== "22f123639d7ef4cd" ||
    data[40] !== 1 ||
    data.subarray(41, 73).toString("hex") !== feed
  )
    throw Error("Invalid price message");
  const exponent = data.readInt32LE(89);
  const value = Number(data.readBigInt64LE(73)) * 10 ** exponent;
  const time = Number(data.readBigInt64LE(93));
  if (
    !Number.isFinite(value) ||
    value <= 0 ||
    exponent < -18 ||
    exponent > 0 ||
    time < 1 ||
    time > now + 30
  )
    throw Error("Invalid oracle value");
  return { value, time };
}

export async function readPrices(
  request = fetch,
  now = Math.floor(Date.now() / 1000),
) {
  const response = await request(
    process.env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "getMultipleAccounts",
        params: [
          feeds.map(([, address]) => address),
          { encoding: "base64", commitment: "confirmed" },
        ],
      }),
      signal: AbortSignal.timeout(6000),
    },
  );
  if (!response.ok) throw Error("RPC unavailable");
  const { result } = await response.json();
  return Object.fromEntries(
    feeds.map(([symbol, , feed], index) => [
      symbol,
      decodePrice(result?.value?.[index], feed, now),
    ]),
  );
}

export default async function prices(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).end();
  }
  try {
    const values = await readPrices();
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=20, stale-while-revalidate=30",
    );
    res.status(200).json(values);
  } catch {
    res.setHeader("Cache-Control", "no-store");
    res.status(503).json({ error: "Oracle temporarily unavailable" });
  }
}
