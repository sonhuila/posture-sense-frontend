import { useState, useMemo } from "react";
import { Volume2, Vibrate, Save, User, Settings } from "lucide-react";
import { Card } from "../ui/card";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { useUserProfile } from "../../hooks/useUserProfile";

export function Configuracion() {
  const { userProfile, updateUserProfile, loading } = useUserProfile();

  // Estados para la configuración de Figma
  const [sensibilidad, setSensibilidad] = useState<"baja" | "media" | "alta">("media");
  const [sonidoActivado, setSonidoActivado] = useState(true);
  const [vibracionActivada, setVibracionActivada] = useState(false);

  // Inicializar formData basado en userProfile
  const initialFormData = useMemo(() => {
    if (userProfile) {
      return {
        name: userProfile.name,
        age: userProfile.age,
        thingSpeakChannelId: userProfile.thingSpeakConfig?.channelId || "",
        thingSpeakApiKey: userProfile.thingSpeakConfig?.apiKey || ""
      };
    }
    return {
      name: "",
      age: 25,
      thingSpeakChannelId: "",
      thingSpeakApiKey: ""
    };
  }, [userProfile]);

  const [formData, setFormData] = useState(initialFormData);

  // Calcular umbral automático basado en la edad
  const umbralAutomatico = useMemo(() => {
    if (!userProfile) return 15;
    return userProfile.thresholds.neutral;
  }, [userProfile]);

  const handleSave = () => {
    updateUserProfile({
      name: formData.name,
      age: formData.age,
      thingSpeakConfig: {
        channelId: formData.thingSpeakChannelId,
        apiKey: formData.thingSpeakApiKey
      }
    });
    alert("Configuración guardada correctamente");
  };

  const handleReset = () => {
    setFormData(initialFormData);
  };

  const hasChanges = useMemo(() => {
    if (!userProfile) return false;
    
    return (
      formData.name !== userProfile.name ||
      formData.age !== userProfile.age ||
      formData.thingSpeakChannelId !== (userProfile.thingSpeakConfig?.channelId || "") ||
      formData.thingSpeakApiKey !== (userProfile.thingSpeakConfig?.apiKey || "")
    );
  }, [formData, userProfile]);

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">Configuración</h1>
        <div className="text-center py-8">Cargando perfil...</div>
      </div>
    );
  }

  const getAgeGroupDescription = (ageGroup: string) => {
    switch (ageGroup) {
      case 'CHILD': return 'Infante (0-12 años)';
      case 'TEEN': return 'Adolescente (13-17 años)';
      case 'ADULT': return 'Adulto (18-59 años)';
      case 'SENIOR': return 'Adulto Mayor (60+ años)';
      default: return '';
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Configuración</h1>

      {/* Indicador de cambios */}
      {hasChanges && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800 text-sm">
            ⚠️ Tienes cambios sin guardar
          </p>
        </div>
      )}

      {/* Sección 1: Perfil de Usuario - Estilo Figma */}
      <Card className="p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-[#2563EB]/10 flex items-center justify-center">
            <User className="w-5 h-5 text-[#2563EB]" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">Perfil de Usuario</h2>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-gray-900 mb-3">Nombre</label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              placeholder="Tu nombre"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-gray-900 mb-3">Edad</label>
            <Input
              type="number"
              value={formData.age}
              onChange={(e) => setFormData({...formData, age: parseInt(e.target.value) || 0})}
              placeholder="Tu edad"
              min="1"
              max="120"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
            />
            {userProfile && (
              <p className="text-sm text-gray-600 mt-2">
                <strong>Grupo:</strong> {getAgeGroupDescription(userProfile.ageGroup)}
              </p>
            )}
          </div>
        </div>
      </Card>

      {/* Sección 2: Umbral Automático - Estilo Figma */}
      <Card className="p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-[#22C55E]/10 flex items-center justify-center">
            <Settings className="w-5 h-5 text-[#22C55E]" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">Umbral de Postura</h2>
        </div>

        <div>
          <label className="block text-gray-900 mb-4">
            Umbral Automático: <span className="text-[#2563EB]">{umbralAutomatico}°</span>
          </label>
          <div className="bg-gray-100 p-4 rounded-lg">
            <p className="text-sm text-gray-700">
              <strong>Configuración automática:</strong> El umbral se ajusta automáticamente según tu edad ({userProfile?.age} años) para garantizar una postura saludable.
            </p>
            {userProfile && (
              <div className="mt-2 text-xs text-gray-600 space-y-1">
                <p>• Umbral neutral: {userProfile.thresholds.neutral}°</p>
                <p>• Umbral riesgo leve: {userProfile.thresholds.mildRisk}°</p>
                <p>• Umbral alto riesgo: {userProfile.thresholds.mildRisk + 5}°</p>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Sección 3: Sensibilidad - Estilo Figma */}
      <Card className="p-8 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Sensibilidad del Sistema</h2>
        
        <div>
          <label className="block text-gray-900 mb-4">Nivel de Sensibilidad</label>
          <div className="flex gap-3">
            {[
              { value: "baja", label: "Baja", desc: "Menos alertas" },
              { value: "media", label: "Media", desc: "Balanceado" },
              { value: "alta", label: "Alta", desc: "Más alertas" }
            ].map((nivel) => (
              <button
                key={nivel.value}
                onClick={() => setSensibilidad(nivel.value as typeof sensibilidad)}
                className={`flex-1 py-4 px-4 rounded-lg transition-all border-2 ${
                  sensibilidad === nivel.value
                    ? "bg-[#2563EB] text-white border-[#2563EB]"
                    : "bg-white text-gray-700 border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="text-sm font-medium">{nivel.label}</div>
                <div className="text-xs opacity-80 mt-1">{nivel.desc}</div>
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Sección 4: Notificaciones - Estilo Figma */}
      <Card className="p-8 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Notificaciones</h2>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Volume2 className="w-5 h-5 text-gray-600" />
              <div>
                <p className="text-gray-900 font-medium">Sonido</p>
                <p className="text-gray-600 text-sm">Reproducir alerta de sonido</p>
              </div>
            </div>
            <button
              onClick={() => setSonidoActivado(!sonidoActivado)}
              className={`w-12 h-6 rounded-full transition-colors relative ${
                sonidoActivado ? "bg-[#2563EB]" : "bg-gray-300"
              }`}
            >
              <span
                className={`absolute w-5 h-5 bg-white rounded-full top-0.5 transition-transform ${
                  sonidoActivado ? "translate-x-6" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Vibrate className="w-5 h-5 text-gray-600" />
              <div>
                <p className="text-gray-900 font-medium">Vibración</p>
                <p className="text-gray-600 text-sm">Activar vibración en alertas</p>
              </div>
            </div>
            <button
              onClick={() => setVibracionActivada(!vibracionActivada)}
              className={`w-12 h-6 rounded-full transition-colors relative ${
                vibracionActivada ? "bg-[#2563EB]" : "bg-gray-300"
              }`}
            >
              <span
                className={`absolute w-5 h-5 bg-white rounded-full top-0.5 transition-transform ${
                  vibracionActivada ? "translate-x-6" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>
        </div>
      </Card>

      {/* Sección 5: ThingSpeak - Estilo minimalista */}
      <Card className="p-8 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Conexión con ThingSpeak</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-gray-900 mb-2">Channel ID</label>
            <Input
              value={formData.thingSpeakChannelId}
              onChange={(e) => setFormData({...formData, thingSpeakChannelId: e.target.value})}
              placeholder="1234567"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-gray-900 mb-2">Write API Key</label>
            <Input
              type="password"
              value={formData.thingSpeakApiKey}
              onChange={(e) => setFormData({...formData, thingSpeakApiKey: e.target.value})}
              placeholder="Tu API Key"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
            />
          </div>
        </div>
      </Card>

      {/* Botones de acción - Estilo Figma */}
      <div className="flex justify-end gap-4">
        {hasChanges && (
          <Button 
            onClick={handleReset}
            className="border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 px-6 py-3"
          >
            Descartar Cambios
          </Button>
        )}
        <Button 
          onClick={handleSave} 
          disabled={!hasChanges}
          className={`px-6 py-3 flex items-center gap-2 ${
            hasChanges 
              ? "bg-[#2563EB] hover:bg-[#1d4ed8]" 
              : "bg-gray-400 cursor-not-allowed"
          } text-white`}
        >
          <Save className="w-4 h-4" />
          {hasChanges ? "Guardar Configuración" : "Sin Cambios"}
        </Button>
      </div>
    </div>
  );
}