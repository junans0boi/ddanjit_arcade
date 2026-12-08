/** 서버가 켜질 때 한 번 실행된다. 요청이 없어도 만료된 점심 룰렛 방이 지워지게 한다. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { lunchDb } = await import("./lib/lunch/server.ts");
  const { purgeExpired } = await import("./lib/lunch/store.ts");
  try {
    purgeExpired(lunchDb());
  } catch (error) {
    console.error(error);
  }
}
