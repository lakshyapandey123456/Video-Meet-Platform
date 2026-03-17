import { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/Auth.css";

function Register(){

  const [name,setName] = useState("");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");

  const handleRegister = (e)=>{

    e.preventDefault();

    console.log({
      name,
      email,
      password
    });

  };

  return(

    <div className="auth-container">

      <div className="auth-card">

        <h1>Create Account</h1>

        <p>Start your video meetings</p>

        <form onSubmit={handleRegister}>

          <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e)=>setName(e.target.value)}
          required
          />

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
            Sign Up
          </button>

        </form>

        <p className="switch">

          Already have an account?

          <Link to="/login">
            Login
          </Link>

        </p>

      </div>

    </div>

  );

}

export default Register;