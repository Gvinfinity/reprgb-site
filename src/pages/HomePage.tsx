import { useState } from "react";
import { Link } from "react-router-dom";
import { Video, ListChecks, Clapperboard, ArrowUpRight } from "lucide-react";
import CameraView from "../components/CameraView";
import ScreeningCard from "../components/ScreeningCard";
import TaskList from "../components/TaskList";
import QuoteTicker from "../components/QuoteTicker";
import { EmptyState, PanelHeading } from "../components/UI";
import { useHouse } from "../state/HouseContext";
import {
  formatDate,
  isThisWeek,
  upcomingScreenings,
  weekBounds,
} from "../lib/house";
export default function HomePage() {
  const { quotes, tasks, screenings, today, cameras, user } = useHouse();
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [cameraId, setCameraId] = useState("");
  const camera =
    cameras.find((item) => item.id === cameraId) ||
    cameras.find((item) => item.status === "online") ||
    cameras[0];
  const weekly = tasks
    .filter((task) => isThisWeek(task, today))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const next = upcomingScreenings(screenings)[0];
  const [start, end] = weekBounds(today);
  return (
    <>
      <h1 className="sr-only">Início</h1>
      <QuoteTicker quotes={quotes} />
      <div className="home-grid">
        <section className="panel home-camera">
          <PanelHeading
            icon={<Video size={18} />}
            title="Câmeras"
            to="/cameras"
            label={`${cameras.length} câmeras`}
          />
          {camera ? (
            <>
              <CameraView
                key={camera.id}
                camera={camera}
                enabled={cameraEnabled}
              />
              <button
                className="button camera-toggle"
                aria-pressed={cameraEnabled}
                onClick={() => setCameraEnabled((value) => !value)}
              >
                {cameraEnabled
                  ? "Desativar visualização"
                  : "Ativar visualização"}
              </button>
              <div className="camera-footer">
                <div>
                  <strong>{camera.name}</strong>
                  <span>{camera.location}</span>
                </div>
                <label className="camera-select">
                  <span className="sr-only">Câmera da página inicial</span>
                  <select
                    value={camera.id}
                    onChange={(event) => setCameraId(event.target.value)}
                  >
                    {cameras.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </>
          ) : (
            <div className="empty-state">
              {user ? (
                "Nenhuma câmera configurada."
              ) : (
                <Link to="/login">Entre para ver as câmeras</Link>
              )}
            </div>
          )}
        </section>
        <section className="panel home-tasks">
          <PanelHeading
            icon={<ListChecks size={18} />}
            title="Tarefas da semana"
            to="/tasks"
            label="Quadro"
          />
          <div className="section-caption">
            <span>
              {formatDate(start)} — {formatDate(end)}
            </span>
            <span>{weekly.length} pendentes</span>
          </div>
          {weekly.length ? (
            <TaskList tasks={weekly} compact />
          ) : (
            <EmptyState title="Nenhuma tarefa pendente nesta semana" />
          )}
          <Link className="panel-footer-link" to="/tasks">
            Ver quadro de tarefas
            <ArrowUpRight size={16} />
          </Link>
        </section>
        <section className="panel home-cinema">
          <PanelHeading
            icon={<Clapperboard size={18} />}
            title="CineRGB"
            to="/cinergb"
            label="Programação"
          />
          {next ? (
            <ScreeningCard screening={next} compact />
          ) : (
            <EmptyState title="Nenhuma sessão anunciada" />
          )}
        </section>
      </div>
    </>
  );
}
