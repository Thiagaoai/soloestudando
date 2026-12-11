// A RPC verifica o token e a sessão no Supabase. O cliente nunca escolhe o ID da conta.
export async function DELETE(req: Request) {
  const authorization = req.headers.get("authorization");
  if (!authorization || !/^Bearer \S+$/i.test(authorization)) {
    return Response.json({ error: "Entre na sua conta para confirmar a exclusão." }, { status: 401 });
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const apiKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (url && apiKey) {
    try {
      const response = await fetch(`${url}/rest/v1/rpc/excluir_minha_conta`, {
        method: "POST", headers: { apikey: apiKey, authorization, "content-type": "application/json" },
        body: "{}", cache: "no-store",
      });
      if (response.ok) return new Response(null, { status: 204 });
      const details = await response.json().catch(() => ({}));
      if (response.status === 401 || response.status === 403 || details.code === "28000") {
        return Response.json({ error: "Sua sessão expirou. Entre novamente para excluir a conta." }, { status: 401 });
      }
    } catch {}
  }
  return Response.json({ error: "Não foi possível confirmar a exclusão. Tente novamente ou fale com o suporte." }, { status: 503 });
}
