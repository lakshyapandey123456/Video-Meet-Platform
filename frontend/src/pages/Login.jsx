import { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/Auth.css";

function Login() {

  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    console.log({
      email,
      password
    });
  };

  return (

    <div className="auth-container">

      <div className="auth-card">

        <h1>Welcome Back</h1>

        <p>Login to continue your meeting</p>

        <form onSubmit={handleLogin}>

          <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e)=>setEmail(e.target.value)}
          required
          />

          <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e)=>setPassword(e.target.value)}
          required
          />

          <button type="submit">
            Login
          </button>

        </form>

        <p className="switch">

          Don't have an account?

          <Link to="/register">
            Sign Up
          </Link>

        </p>

      </div>

    </div>

  );

}

export default Login;