--!strict
local Players = game:GetService("Players")
local almacen = game:GetService("DataStoreService"):GetDataStore("Monedas")
local cargado: { [Player]: boolean } = {}
Players.PlayerAdded:Connect(function(jugador)
	local marcador = Instance.new("Folder")
	marcador.Name = "leaderstats"
	local monedas = Instance.new("IntValue")
	monedas.Name = "Monedas"
	monedas.Parent = marcador
	marcador.Parent = jugador
	local bien, valor = pcall(function() return almacen:GetAsync(tostring(jugador.UserId)) end)
	if not bien then
		warn("No se pudo cargar. No guardaremos encima.")
		return
	end
	if type(valor) == "number" then monedas.Value = valor end
	cargado[jugador] = true
end)
local function guardar(jugador: Player)
	local marcador = jugador:FindFirstChild("leaderstats")
	local monedas = marcador and marcador:FindFirstChild("Monedas")
	if not cargado[jugador] or not monedas then return end
	local bien = pcall(function() almacen:SetAsync(tostring(jugador.UserId), (monedas :: IntValue).Value) end)
	if not bien then warn("No se pudo guardar.") end
end
Players.PlayerRemoving:Connect(function(jugador)
	guardar(jugador)
	cargado[jugador] = nil
end)
game:BindToClose(function() for _, jugador in Players:GetPlayers() do guardar(jugador) end end)
