import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { VideoOff } from "lucide-react";
import { cameraService } from "../services/cameraService";
import { Camera } from "../models/Camera";
import { useHouse } from "../state/HouseContext";
export default function CameraView({
  camera,
  enabled = true,
}: {
  camera: Camera;
  enabled?: boolean;
}) {
  const { user } = useHouse();
  const ref = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState(""),
    [playing, setPlaying] = useState(false),
    [retry, setRetry] = useState(0);
  useEffect(() => {
    setPlaying(false);
    setState("");
    if (!user || !enabled || camera.status !== "online") return;
    const video = ref.current;
    if (!video) return;
    if (typeof MediaSource === "undefined") {
      setState("Este navegador não oferece suporte a MSE.");
      return;
    }
    let disposed = false,
      retries = 0,
      timer: ReturnType<typeof setTimeout> | undefined,
      cleanup = () => {};
    const codecs = [
      "avc1.640029",
      "avc1.64002A",
      "avc1.640033",
      "hvc1.1.6.L153.B0",
      "mp4a.40.2",
      "mp4a.40.5",
      "flac",
      "opus",
    ].filter((codec) =>
      MediaSource.isTypeSupported('video/mp4; codecs="' + codec + '"'),
    );
    if (!codecs.length) {
      setState("Nenhum codec MSE compatível neste navegador.");
      return;
    }
    const connect = () => {
      if (disposed) return;
      setPlaying(false);
      setState("Conectando…");
      const source = new MediaSource(),
        objectUrl = URL.createObjectURL(source);
      video.src = objectUrl;
      let ws: WebSocket | undefined,
        buffer: SourceBuffer | undefined,
        queue: ArrayBuffer[] = [],
        bytes = 0,
        ended = false;
      let startup: ReturnType<typeof setTimeout>;
      const fail = (message: string, reconnect = true) => {
        if (ended || disposed) return;
        ended = true;
        cleanup();
        setPlaying(false);
        if (reconnect && retries < 3) {
          retries++;
          setState("Reconectando…");
          timer = setTimeout(connect, 1000 * 2 ** (retries - 1));
        } else setState(message);
      };
      const pump = () => {
        if (
          !buffer ||
          buffer.updating ||
          ended ||
          disposed ||
          source.readyState !== "open"
        )
          return;
        try {
          if (buffer.buffered.length) {
            const end = buffer.buffered.end(buffer.buffered.length - 1);
            if (end - video.currentTime > 5)
              video.currentTime = Math.max(0, end - 1);
            const cutoff = Math.min(video.currentTime - 2, end - 10);
            if (cutoff > buffer.buffered.start(0) + 1) {
              buffer.remove(buffer.buffered.start(0), cutoff);
              return;
            }
          }
          const chunk = queue.shift();
          if (chunk) {
            bytes -= chunk.byteLength;
            buffer.appendBuffer(chunk);
          }
        } catch {
          fail("Não foi possível reproduzir o stream.");
        }
      };
      const open = () => {
        const url = cameraService.mseUrl(camera.id);
        ws = new WebSocket(url);
        ws.binaryType = "arraybuffer";
        ws.onopen = () =>
          ws?.send(JSON.stringify({ type: "mse", value: codecs.join(",") }));
        ws.onmessage = (event) => {
          if (ended || disposed) return;
          if (typeof event.data === "string") {
            try {
              const message = JSON.parse(event.data);
              if (message.type === "error") {
                fail("Stream indisponível.");
                return;
              }
              if (message.type === "mse") {
                if (
                  buffer ||
                  typeof message.value !== "string" ||
                  !MediaSource.isTypeSupported(message.value)
                ) {
                  fail("Codec de vídeo não suportado.", false);
                  return;
                }
                buffer = source.addSourceBuffer(message.value);
                buffer.mode = "segments";
                buffer.addEventListener("updateend", pump);
                buffer.addEventListener("error", () => fail("Erro no vídeo."));
                pump();
              }
            } catch {
              fail("Resposta de vídeo inválida.");
            }
          } else if (event.data instanceof ArrayBuffer) {
            bytes += event.data.byteLength;
            if (bytes > 8 * 1024 * 1024) {
              fail("Conexão lenta demais para esta câmera.");
              return;
            }
            queue.push(event.data);
            pump();
          }
        };
        ws.onerror = () => fail("Não foi possível conectar à câmera.");
        ws.onclose = (event) =>
          fail(
            event.code === 4001
              ? "Sessão encerrada. Entre novamente."
              : "Conexão com a câmera encerrada.",
            event.code !== 4001,
          );
      };
      const onPlaying = () => {
        clearTimeout(startup);
        setPlaying(true);
        setState("");
      };
      video.addEventListener("playing", onPlaying);
      source.addEventListener("sourceopen", open, { once: true });
      startup = setTimeout(() => fail("A câmera não respondeu."), 15000);
      cleanup = () => {
        ended = true;
        clearTimeout(startup);
        source.removeEventListener("sourceopen", open);
        if (ws) {
          ws.onmessage = null;
          ws.onerror = null;
          ws.onclose = null;
          ws.close();
        }
        if (buffer) {
          buffer.removeEventListener("updateend", pump);
          try {
            if (buffer.updating) buffer.abort();
          } catch {}
        }
        queue = [];
        bytes = 0;
        video.removeEventListener("playing", onPlaying);
        video.pause();
        video.removeAttribute("src");
        video.load();
        URL.revokeObjectURL(objectUrl);
      };
    };
    connect();
    return () => {
      disposed = true;
      clearTimeout(timer);
      cleanup();
    };
  }, [camera.id, camera.status, enabled, user?.id, retry]);
  return (
    <div className="camera-visual">
      {!user ? (
        <div className="camera-message">
          <VideoOff />
          <Link className="button" to="/login">
            Entre para ver as câmeras
          </Link>
        </div>
      ) : !enabled ? (
        <div className="camera-message">
          <VideoOff />
          <strong>Visualização desativada</strong>
        </div>
      ) : camera.status !== "online" ? (
        <div className="camera-message">
          <strong>Câmera indisponível</strong>
        </div>
      ) : (
        <>
          <video
            ref={ref}
            autoPlay
            muted
            playsInline
            controls
            aria-label={"Câmera: " + camera.name}
            className={playing ? "loaded" : ""}
          />
          {!playing && (
            <div className="camera-message" role="status">
              <span>{state || "Conectando…"}</span>
              {!["", "Conectando…", "Reconectando…"].includes(state) && (
                <button
                  className="button small"
                  onClick={() => setRetry((r) => r + 1)}
                >
                  Tentar novamente
                </button>
              )}
            </div>
          )}
        </>
      )}
      {playing && <span className="camera-overlay-label">AO VIVO</span>}
      <span className="camera-overlay-id">{camera.name}</span>
    </div>
  );
}
