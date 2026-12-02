import { useState } from 'react';
import { useNavigate } from "react-router-dom";  
import Form from "../components/Form";
import TextField from "../components/TextField";
import SecretField from "../components/SecretField";
import useLogin from "../services/useLogin";

export default function Login(){
    const navigate = useNavigate();
    const { login } = useLogin();
    const [data, setData] = useState({
        username: "",
        password: "",  
    });

    async function submitHandler(e){ // e es un objeto que se pasa a la funcion con la informacion del evento
        e.preventDefault();
        try {
        const res = await login(data);
        console.log(res);
        alert('Login exitoso');
        } catch (error) {
            alert('Error en el login.');
        }
    }

    function cancelHandler(){
        navigate('/');
    }

    return <h6>
        Login
        <Form
            title="Login"
            onSubmit={submitHandler}
            submitLabel="Iniciar sesión"
            onCancel={cancelHandler}
        >
            <TextField 
            label= "Nombre de usuario:"
            value={data.username}
            onChange={newValue => setData(data => ({ ...data, username: newValue}))}
            required
            />
            <SecretField
            label= "Contraseña:"
            value={data.password}
            onChange={newValue => setData(data => ({ ...data, password: newValue}))}
            required
            />
        </Form>
    </h6>
}
