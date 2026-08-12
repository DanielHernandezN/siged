"use client";


export default function Home() {

    return(

    <main>
        <section>
            <h1>Login SIGED</h1>
        </section>
      
    <section>
        <form>
          <label htmlFor="username">
          Usuario:
          </label>
          
          <input type="text" id="username" name="username" required 
          className="block text-sm font-medium text-gray-700 border rounded-md"/>

          <label htmlFor="password">
          Contraseña:
          </label>
        
          <input type="password" id="password" name="password" required 
          className="block text-sm font-medium text-gray-700 border rounded-md"/>

          <button type="submit">
            Ingresar
          </button>
        
        </form>
    </section>

    </main>
    
)
}