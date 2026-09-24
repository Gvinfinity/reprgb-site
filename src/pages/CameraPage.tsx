import { useState } from "react";
import { Maximize2 } from "lucide-react";
import { useHouse } from "../state/HouseContext";
import { Link } from "react-router-dom";
import { Camera } from "../models/Camera";
import CameraView from "../components/CameraView";
import Dialog from "../components/Dialog";
import { PageHeading, StatusBadge } from "../components/UI";
export default function CameraPage() {
  const { cameras, user } = useHouse();
  const [enabled, setEnabled] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<Camera | null>(null);
  return (
    <>
      <PageHeading
        title="Câmeras"
        action={<span className="count-label">{cameras.length} câmeras</span>}
      />
      <div className="info-strip">
        Ative somente as câmeras que deseja acompanhar.
      </div>
      {!user && (
        <Link className="button" to="/login">
          Entre para ver as câmeras
        </Link>
      )}
      {user && !cameras.length && <p>Nenhuma câmera configurada.</p>}
      <div className="camera-grid">
        {cameras.map((camera, index) => (
          <article className="panel camera-card" key={camera.id}>
            <div className="camera-card-title">
              <span className="camera-number">0{index + 1}</span>
              <div>
                <h2>{camera.name}</h2>
                <p>{camera.location}</p>
              </div>
              <StatusBadge tone={camera.status === "online" ? "green" : ""}>
                {camera.status === "online" ? "Disponível" : "Offline"}
              </StatusBadge>
            </div>
            <CameraView
              camera={camera}
              enabled={!!enabled[camera.id] && selected?.id !== camera.id}
            />
            <button
              className="button camera-toggle"
              aria-pressed={!!enabled[camera.id]}
              aria-label={`Visualizar ${camera.name}`}
              onClick={() =>
                setEnabled((current) => ({
                  ...current,
                  [camera.id]: !current[camera.id],
                }))
              }
            >
              {enabled[camera.id]
                ? "Desativar visualização"
                : "Ativar visualização"}
            </button>
            <button
              className="camera-expand"
              onClick={() => setSelected(camera)}
            >
              Ampliar câmera
              <Maximize2 size={15} />
            </button>
          </article>
        ))}
      </div>
      {selected && user && (
        <Dialog
          title={selected.name}
          onClose={() => setSelected(null)}
          className="camera-dialog"
        >
          <CameraView camera={selected} />
          <p className="dialog-description">{selected.location} · Frigate</p>
        </Dialog>
      )}
    </>
  );
}
