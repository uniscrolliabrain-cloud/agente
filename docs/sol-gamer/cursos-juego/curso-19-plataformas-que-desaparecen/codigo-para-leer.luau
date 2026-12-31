--!strict
local Workspace = game:GetService("Workspace")
local AVISOS = 3 -- cuántas veces parpadea
local RITMO = 0.3 -- segundos entre parpadeos
local VUELVE = 3 -- segundos que tarda en volver
local function crearPlataforma(lugar: Vector3)
	local suelo = Instance.new("Part")
	suelo.Size, suelo.Position, suelo.Anchored = Vector3.new(8, 1, 8), lugar, true
	suelo.Parent = Workspace
	local ocupada = false
	suelo.Touched:Connect(function(parte)
		local cuerpo = parte.Parent
		if ocupada or not cuerpo or not cuerpo:FindFirstChildOfClass("Humanoid") then return end
		ocupada = true
		for _ = 1, AVISOS do
			suelo.Transparency = 0.6
			task.wait(RITMO)
			suelo.Transparency = 0
			task.wait(RITMO)
		end
		suelo.Transparency, suelo.CanCollide = 1, false
		task.wait(VUELVE)
		suelo.Transparency, suelo.CanCollide = 0, true
		ocupada = false
	end)
end
for numero = 1, 3 do
	crearPlataforma(Vector3.new(0, 10, -12 * numero))
end
