import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function DrawingApp() {
  const [page, setPage] = useState("auth");
  const [drawings, setDrawings] = useState([]);
  const [filter, setFilter] = useState("public");
  const canvasRef = useRef(null);
  const [drawing, setDrawing] = useState(false);

  const [color, setColor] = useState("#000000");
  const [lineWidth, setLineWidth] = useState(3);

  const [showSave, setShowSave] = useState(false);
  const [name, setName] = useState("");
  const [isPublic, setIsPublic] = useState(true);

  // AUTH
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    const initialized = localStorage.getItem("initialized");

    // 👉 Изчисти САМО веднъж (при първо пускане след този ъпдейт)
    if (!initialized) {
      localStorage.removeItem("drawings");
      localStorage.removeItem("users");
      localStorage.removeItem("currentUser");
      localStorage.setItem("initialized", "true");
    }

    // 👉 Зареждане на данните нормално
    const savedDrawings = localStorage.getItem("drawings");
    const savedUsers = localStorage.getItem("users");
    const savedUser = localStorage.getItem("currentUser");

    if (savedDrawings) setDrawings(JSON.parse(savedDrawings));
    if (savedUsers) setUsers(JSON.parse(savedUsers));
    if (savedUser) {
      setCurrentUser(savedUser);
      setPage("home");
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("drawings", JSON.stringify(drawings));
  }, [drawings]);

  useEffect(() => {
    localStorage.setItem("users", JSON.stringify(users));
  }, [users]);

  const register = () => {
    if (!username || !password) return;

    setUsers([...users, { username, password }]);
    setCurrentUser(username);
    localStorage.setItem("currentUser", username);
    setPage("home");
  };

  const login = () => {
    const user = users.find(
      (u) => u.username === username && u.password === password
    );

    if (!user) {
      alert("Грешни данни!");
      return;
    }

    setCurrentUser(username);
    localStorage.setItem("currentUser", username);
    setPage("home");
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem("currentUser");
    setPage("auth");
  };

  const startDrawing = (e) => {
    const ctx = canvasRef.current.getContext("2d");
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
    setDrawing(true);
  };

  const draw = (e) => {
    if (!drawing) return;
    const ctx = canvasRef.current.getContext("2d");
    ctx.lineTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
    ctx.stroke();
  };

  const stopDrawing = () => setDrawing(false);

  const handleSave = () => {
    const image = canvasRef.current.toDataURL();

    setDrawings((prev) => [
      ...prev,
      {
        id: Date.now(),
        name,
        image,
        public: isPublic,
        owner: currentUser,
      },
    ]);

    setName("");
    setShowSave(false);

    const ctx = canvasRef.current.getContext("2d");
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
  };

  const clearCanvas = () => {
    const ctx = canvasRef.current.getContext("2d");
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
  };

  const visibleDrawings = drawings.filter((d) => {
    if (filter === "public") return d.public;
    return !d.public && d.owner === currentUser;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-300 via-purple-300 to-pink-300 p-6 space-y-6">

      {/* AUTH PAGE */}
      {page === "auth" && (
        <Card className="max-w-md mx-auto text-center">
          <CardContent className="space-y-4">
            <h1 className="text-2xl font-bold">Вход / Регистрация</h1>
            <Input placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
            <Input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <div className="flex gap-2 justify-center">
              <Button onClick={login}>Вход</Button>
              <Button onClick={register}>Регистрация</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* MAIN APP */}
      {currentUser && (
        <>
          <div className="flex gap-4">
            <Button onClick={() => setPage("home")}>Начало</Button>
            <Button onClick={() => setPage("gallery")}>Галерия</Button>
            <Button onClick={logout}>Изход</Button>
          </div>

          {page === "home" && (
            <Card className="text-center">
              <CardContent className="space-y-4">
                <h1 className="text-3xl font-bold">🎨 Здравей, {currentUser}</h1>
                <Button onClick={() => setPage("draw")}>Създай рисунка</Button>
              </CardContent>
            </Card>
          )}

          {page === "draw" && (
            <Card>
              <CardContent className="space-y-4">
                <div className="flex gap-4">
                  <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
                  <input type="range" min="1" max="20" value={lineWidth} onChange={(e) => setLineWidth(e.target.value)} />
                </div>

                <canvas
                  ref={canvasRef}
                  width={600}
                  height={400}
                  className="border rounded-xl bg-white"
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                />

                <div className="flex gap-2">
                  <Button onClick={() => setShowSave(true)}>💾 Save</Button>
                  <Button onClick={clearCanvas}>🧹 Clear</Button>
                </div>

                {showSave && (
                  <div className="p-4 bg-white rounded-xl shadow">
                    <Input placeholder="Име" value={name} onChange={(e) => setName(e.target.value)} />
                    <label>
                      <input type="checkbox" checked={isPublic} onChange={() => setIsPublic(!isPublic)} /> Public
                    </label>
                    <div className="flex gap-2">
                      <Button onClick={handleSave}>Запази</Button>
                      <Button onClick={() => setShowSave(false)}>Отказ</Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {page === "gallery" && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <Button onClick={() => setFilter("public")}>Public</Button>
                <Button onClick={() => setFilter("private")}>Private</Button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {visibleDrawings.map((d) => (
                  <Card key={d.id}>
                    <CardContent>
                      <p className="font-bold">{d.name}</p>
                      <img src={d.image} className="rounded-xl" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
