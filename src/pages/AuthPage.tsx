import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { authService } from "../services/authService";
import { apiMessage } from "../services/api";
import { useHouse } from "../state/HouseContext";
import { PageHeading } from "../components/UI";
export default function AuthPage({ register = false }: { register?: boolean }) {
  const { refresh } = useHouse(),
    navigate = useNavigate(),
    [params] = useSearchParams();
  const token = params.get("invite") || "";
  const [name, setName] = useState(""),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [confirmation, setConfirmation] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  return (
    <section className="auth-panel panel">
      <PageHeading title={register ? "Criar conta" : "Entrar"} />
      {register && !token ? (
        <p>Peça a um administrador um link de convite para criar sua conta.</p>
      ) : (
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            setError("");
            if (register && password !== confirmation) {
              setError("As senhas não coincidem.");
              return;
            }
            setBusy(true);
            try {
              if (register)
                await authService.register({ name, email, password, token });
              await authService.login({ email, password });
              await refresh();
              navigate("/");
            } catch (e) {
              setError(apiMessage(e));
            } finally {
              setPassword("");
              setConfirmation("");
              setBusy(false);
            }
          }}
        >
          <fieldset
            disabled={busy}
            style={{ border: 0, padding: 0, minWidth: 0 }}
          >
            {register && (
              <label className="field">
                Nome
                <input
                  required
                  value={name}
                  autoComplete="name"
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
            )}
            <label className="field">
              E-mail
              <input
                required
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label className="field">
              Senha
              <input
                required
                type="password"
                minLength={register ? 10 : 1}
                maxLength={128}
                autoComplete={register ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            {register && (
              <label className="field">
                Confirmar senha
                <input
                  required
                  type="password"
                  autoComplete="new-password"
                  value={confirmation}
                  onChange={(e) => setConfirmation(e.target.value)}
                />
              </label>
            )}
            {error && <p role="alert">{error}</p>}
            <button className="button primary">
              {busy ? "Aguarde…" : register ? "Criar conta" : "Entrar"}
            </button>
          </fieldset>
        </form>
      )}
      <Link className="auth-link" to={register ? "/login" : "/register"}>
        {register ? "Já tenho uma conta" : "Criar uma conta"}
      </Link>
      <p className="form-hint">
        Para recuperar sua senha, procure o administrador da casa.
      </p>
    </section>
  );
}
