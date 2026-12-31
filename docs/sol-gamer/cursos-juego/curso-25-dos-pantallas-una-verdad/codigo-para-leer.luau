--!strict
-- Esto vive en el SERVIDOR. La persona solo manda el nombre de lo que quiere.
local PRECIOS: { [string]: number } = { linterna = 10, capa = 25 }
local pedir = Instance.new("RemoteEvent")
pedir.Name = "PedirCompra"
pedir.Parent = game:GetService("ReplicatedStorage")
local ultima: { [Player]: number } = {}
pedir.OnServerEvent:Connect(function(jugador, cosa: unknown)
	if os.clock() - (ultima[jugador] or 0) < 0.5 then return end
	ultima[jugador] = os.clock()
	if type(cosa) ~= "string" then return end
	local precio = PRECIOS[cosa]
	local marcador = jugador:FindFirstChild("leaderstats")
	local monedas = marcador and marcador:FindFirstChild("Monedas") :: IntValue?
	if not precio or not monedas or monedas.Value < precio then
		pedir:FireClient(jugador, false)
		return
	end
	monedas.Value -= precio
	pedir:FireClient(jugador, true)
end)
game:GetService("Players").PlayerRemoving:Connect(function(jugador) ultima[jugador] = nil end)
