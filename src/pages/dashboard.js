import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from "chart.js";
import { Doughnut, Bar } from "react-chartjs-2";
import "../../src/styles/dashboard.css";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
);

// ─── estilos inline (mesmo estilo das outras telas) ────────────────────────────
const styles = `
  
`;

// ─── Tooltip customizado ──────────────────────────────────────────────────────
const tooltipPlugin = {
  backgroundColor: "#141310",
  borderColor: "#2a2822",
  borderWidth: 1,
  titleColor: "#c8a96e",
  bodyColor: "#d4cfc6",
  padding: 10,
  cornerRadius: 4,
  titleFont: { family: "'DM Mono', monospace", size: 10, weight: "500" },
  bodyFont: { family: "'DM Mono', monospace", size: 11 },
};

// ─── Cores padrão ─────────────────────────────────────────────────────────────
const COLORS = {
  pendente: "#cf6f6f",
  andamento: "#e0a44a",
  concluida: "#6fcf6f",
  gold: "#c8a96e",
  dim: "#2a2822",
};

// ─── Componente principal ─────────────────────────────────────────────────────
function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }
    carregarStats(token);
  }, []);

  function carregarStats(token) {
    setLoading(true);
    fetch("http://localhost:8000/api/dashboard/stats", {
      headers: {
        Authorization: "Bearer " + (token || localStorage.getItem("token")),
      },
    })
      .then((r) => r.json())
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }

  function logout() {
    fetch("http://localhost:8000/api/logout", {
      method: "POST",
      headers: { Authorization: "Bearer " + localStorage.getItem("token") },
    }).then(() => {
      localStorage.removeItem("token");
      navigate("/");
    });
  }

  // ─ Funcionar como um "banco de dados" para gráficos ─────────────────────────────────────────────────────
  const doughnutData = stats
    ? {
        labels: ["Pendentes", "Em Andamento", "Concluídas"],
        datasets: [
          {
            data: [stats.pendentes, stats.em_andamento, stats.concluidas],
            backgroundColor: [
              COLORS.pendente + "cc",
              COLORS.andamento + "cc",
              COLORS.concluida + "cc",
            ],
            borderColor: [COLORS.pendente, COLORS.andamento, COLORS.concluida],
            borderWidth: 1.5,
            hoverOffset: 6,
          },
        ],
      }
    : null;

  const barData = stats
    ? {
        labels: ["Concluídas", "Não Finalizadas"],
        datasets: [
          {
            label: "Tarefas",
            data: [stats.concluidas, stats.pendentes + stats.em_andamento],
            backgroundColor: [COLORS.concluida + "99", COLORS.pendente + "99"],
            borderColor: [COLORS.concluida, COLORS.pendente],
            borderWidth: 1.5,
            borderRadius: 3,
            borderSkipped: false,
          },
        ],
      }
    : null;

  const doughnutOpts = {
    responsive: true,
    cutout: "70%",
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          color: "#d4cfc6",
          font: { family: "'DM Mono', monospace", size: 10 },
          padding: 16,
          usePointStyle: true,
          pointStyleWidth: 8,
        },
      },
      tooltip: { callbacks: {}, ...tooltipPlugin },
    },
  };

  const barOpts = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: tooltipPlugin,
    },
    scales: {
      x: {
        ticks: {
          color: "#6b6760",
          font: { family: "'DM Mono', monospace", size: 10 },
        },
        grid: { color: "#1e1d1a" },
        border: { color: "#2a2822" },
      },
      y: {
        ticks: {
          color: "#6b6760",
          font: { family: "'DM Mono', monospace", size: 10 },
          stepSize: 1,
        },
        grid: { color: "#1e1d1a" },
        border: { color: "#2a2822" },
        beginAtZero: true,
      },
    },
  };

  const total = stats ? stats.total : 0;
  const pctConcluidas = total
    ? Math.round((stats.concluidas / total) * 100)
    : 0;
  const pctAndamento = total
    ? Math.round((stats.em_andamento / total) * 100)
    : 0;
  const pctPendentes = total ? Math.round((stats.pendentes / total) * 100) : 0;

  return (
    <>
      <style>{styles}</style>
      <div className="dash-page">
        {/* Navbar */}
        <nav
          className="navbar navbar-dark fixed-top"
          style={{ background: "#141310", borderBottom: "1px solid #2a2822" }}
        >
          <div className="container-fluid">
            <span
              className="navbar-brand"
              style={{
                color: "#c8a96e",
                fontFamily: "'DM Mono', monospace",
                fontSize: "0.85rem",
                letterSpacing: "0.1em",
              }}
            >
              Gerador de Tarefas
            </span>
            <button
              className="navbar-toggler"
              type="button"
              data-bs-toggle="offcanvas"
              data-bs-target="#menu"
            >
              <span className="navbar-toggler-icon"></span>
            </button>
            <div className="offcanvas offcanvas-end text-bg-dark" id="menu">
              <div className="offcanvas-header">
                <h5 className="offcanvas-title">MENU</h5>
                <button
                  className="btn-close btn-close-white"
                  data-bs-dismiss="offcanvas"
                ></button>
              </div>
              <div className="offcanvas-body">
                <ul className="navbar-nav">
                  <li className="nav-item">
                    <button
                      className="nav-link"
                      onClick={() => navigate("/tarefas")}
                    >
                      Lista de Tarefas
                    </button>
                  </li>
                  <li className="nav-item">
                    <button
                      className="nav-link"
                      onClick={() => navigate("/criar")}
                    >
                      Criar Tarefa
                    </button>
                  </li>
                  <li className="nav-item">
                    <button
                      className="nav-link"
                      onClick={logout}
                      style={{ color: "#cf6f6f" }}
                    >
                      🚪 Logout
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </nav>

        <div className="dash-container">
          {/* Header */}
          <div className="dash-header">
            <div>
              <h1 className="dash-title">Dashboard</h1>
              <p className="dash-subtitle">Visão geral das tarefas</p>
            </div>
            <span className="dash-badge">Analytics</span>
          </div>

          {loading ? (
            <div className="loading-wrap">
              <div>
                <span className="loading-dot" style={{ marginRight: 4 }}></span>
                <span className="loading-dot" style={{ marginRight: 4 }}></span>
                <span className="loading-dot"></span>
              </div>
              <span
                style={{
                  fontSize: "0.65rem",
                  color: "#3a3830",
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                }}
              >
                Carregando dados...
              </span>
            </div>
          ) : (
            <>
              {/* Charts */}
              <div className="charts-grid">
                {/* Doughnut — distribuição por status */}
                <div className="chart-card">
                  <div className="chart-title">Distribuição por Status</div>
                  <div className="chart-inner">
                    {doughnutData && (
                      <div style={{ width: "100%", maxWidth: 260 }}>
                        <Doughnut data={doughnutData} options={doughnutOpts} />
                      </div>
                    )}
                  </div>
                </div>

                {/* Bar — concluídas vs não finalizadas */}
                <div className="chart-card">
                  <div className="chart-title">
                    Concluídas vs Não Finalizadas
                  </div>
                  <div className="chart-inner">
                    {barData && (
                      <div style={{ width: "100%" }}>
                        <Bar data={barData} options={barOpts} />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Progress bars */}
              <div className="progress-card">
                <div className="progress-title">Taxa de Progresso</div>

                <div className="progress-row">
                  <span className="progress-label">Concluídas</span>
                  <div className="progress-bar-bg">
                    <div
                      className="progress-bar-fill"
                      style={{
                        width: `${pctConcluidas}%`,
                        background: COLORS.concluida,
                      }}
                    />
                  </div>
                  <span className="progress-pct">{pctConcluidas}%</span>
                </div>

                <div className="progress-row">
                  <span className="progress-label">Em Andamento</span>
                  <div className="progress-bar-bg">
                    <div
                      className="progress-bar-fill"
                      style={{
                        width: `${pctAndamento}%`,
                        background: COLORS.andamento,
                      }}
                    />
                  </div>
                  <span className="progress-pct">{pctAndamento}%</span>
                </div>

                <div className="progress-row">
                  <span className="progress-label">Pendentes</span>
                  <div className="progress-bar-bg">
                    <div
                      className="progress-bar-fill"
                      style={{
                        width: `${pctPendentes}%`,
                        background: COLORS.pendente,
                      }}
                    />
                  </div>
                  <span className="progress-pct">{pctPendentes}%</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}

export default Dashboard;
