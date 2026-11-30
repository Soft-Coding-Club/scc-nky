/** @type {import('next').NextConfig} */
const staticProjects = [
  "sorry",
  "nicetomeetyou",
  "give-me-love",
  "rgb-popups",
  "scc-motion",
  "sibuncho",
  "draw_key",
  "mobile/1",
  "mobile/2",
  "mobile/3",
  "mobile/4",
  "mobile/5",
  "mobile/6",
];

const nextConfig = {
  async rewrites() {
    return [
      ...staticProjects.map((project) => ({
        source: `/${project}`,
        destination: `/${project}/index.html`,
      })),
      ...["r", "g", "b"].map((channel) => ({
        source: `/rgb-popups/${channel}`,
        destination: "/rgb-popups/popup.html",
      })),
    ];
  },
};

export default nextConfig;
