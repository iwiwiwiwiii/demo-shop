import { useState } from "react";

export default function LoginPage({ users, onLogin, onBack }) {
  const [loginInput, setLoginInput] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    onLogin(loginInput.trim());
  };

  return (
    <div className="panel login-box">
      <div className="page-bar">
        <h1>Авторизация</h1>
        <button type="button" className="btn" onClick={onBack}>← Назад</button>
      </div>
      <form onSubmit={handleSubmit}>
        <label htmlFor="login-input">
          <strong>Логин пользователя:</strong>
        </label>
        <input
          id="login-input"
          className="input"
          value={loginInput}
          onChange={(event) => setLoginInput(event.target.value)}
          placeholder="Например: client1, manager1, admin1"
        />
        <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: 12 }}>
          Войти
        </button>
      </form>
    </div>
  );
}