import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Chart, registerables } from 'chart.js';
import { EstadisticasService } from '../../services/estadisticas';
import { ResaltarCardDirective } from '../../directives/resaltar-card.directive';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard-estadisticas',
  imports: [CommonModule, FormsModule, ResaltarCardDirective],
  templateUrl: './dashboard-estadisticas.html',
  styleUrls: ['./dashboard-estadisticas.scss'],
})
export class DashboardEstadisticasComponent implements AfterViewInit, OnDestroy {
  private estadisticasService = inject(EstadisticasService);

  @ViewChild('canvasPubsUsuario') canvasPubsUsuario!: ElementRef<HTMLCanvasElement>;
  @ViewChild('canvasComentariosTiempo') canvasComentariosTiempo!: ElementRef<HTMLCanvasElement>;
  @ViewChild('canvasComentariosPub') canvasComentariosPub!: ElementRef<HTMLCanvasElement>;

  private chartPubsUsuario: Chart | null = null;
  private chartComentariosTiempo: Chart | null = null;
  private chartComentariosPub: Chart | null = null;

  desde = '';
  hasta = '';

  cargando = signal(false);
  error = signal('');
  totalPublicaciones = signal(0);
  totalComentarios = signal(0);
  sinDatosPubs = signal(false);
  sinDatosTiempo = signal(false);
  sinDatosPorPub = signal(false);

  private readonly paleta = [
    '#4CC9F0',
    '#4361EE',
    '#7209B7',
    '#F72585',
    '#3A0CA3',
    '#06D6A0',
    '#FFB703',
    '#FB8500',
  ];

  ngAfterViewInit(): void {
    this.aplicarRangoDias(30);
  }

  ngOnDestroy(): void {
    this.destruirGraficos();
  }

  aplicarRangoDias(dias: number): void {
    const hoy = new Date();
    const inicio = new Date();
    inicio.setDate(hoy.getDate() - dias);

    this.desde = this.formatearFechaInput(inicio);
    this.hasta = this.formatearFechaInput(hoy);
    this.cargarEstadisticas();
  }

  limpiarFiltros(): void {
    this.desde = '';
    this.hasta = '';
    this.cargarEstadisticas();
  }

  cargarEstadisticas(): void {
    this.error.set('');

    if (this.desde && this.hasta && this.desde > this.hasta) {
      this.error.set('La fecha "Desde" no puede ser mayor a "Hasta".');
      return;
    }

    this.cargando.set(true);

    forkJoin({
      pubsPorUsuario: this.estadisticasService.publicacionesPorUsuario(this.desde, this.hasta),
      comentariosTiempo: this.estadisticasService.comentariosPorTiempo(this.desde, this.hasta),
      comentariosPorPub: this.estadisticasService.comentariosPorPublicacion(this.desde, this.hasta),
    }).subscribe({
      next: ({ pubsPorUsuario, comentariosTiempo, comentariosPorPub }) => {
        this.totalPublicaciones.set(
          pubsPorUsuario.reduce((acc, item) => acc + item.cantidad, 0),
        );
        this.totalComentarios.set(comentariosTiempo.total || 0);

        this.sinDatosPubs.set(pubsPorUsuario.length === 0);
        this.sinDatosTiempo.set(comentariosTiempo.porFecha.length === 0);
        this.sinDatosPorPub.set(comentariosPorPub.length === 0);

        this.renderizarPubsUsuario(pubsPorUsuario);
        this.renderizarComentariosTiempo(comentariosTiempo.porFecha);
        this.renderizarComentariosPorPub(comentariosPorPub);

        this.cargando.set(false);
      },
      error: (err) => {
        this.error.set(err?.error?.message || 'Error al cargar las estadísticas.');
        this.cargando.set(false);
      },
    });
  }

  private renderizarPubsUsuario(datos: any[]): void {
    this.chartPubsUsuario?.destroy();
    this.chartPubsUsuario = null;
    if (!datos.length || !this.canvasPubsUsuario) return;

    this.chartPubsUsuario = new Chart(this.canvasPubsUsuario.nativeElement, {
      type: 'bar',
      data: {
        labels: datos.map((d) => `@${d.nombreUsuario}`),
        datasets: [
          {
            label: 'Publicaciones',
            data: datos.map((d) => d.cantidad),
            backgroundColor: '#4CC9F0',
            borderRadius: 8,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, ticks: { stepSize: 1 } },
        },
      },
    });
  }

  private renderizarComentariosTiempo(datos: { fecha: string; cantidad: number }[]): void {
    this.chartComentariosTiempo?.destroy();
    this.chartComentariosTiempo = null;
    if (!datos.length || !this.canvasComentariosTiempo) return;

    this.chartComentariosTiempo = new Chart(this.canvasComentariosTiempo.nativeElement, {
      type: 'line',
      data: {
        labels: datos.map((d) => d.fecha),
        datasets: [
          {
            label: 'Comentarios por día',
            data: datos.map((d) => d.cantidad),
            borderColor: '#4361EE',
            backgroundColor: 'rgba(67, 97, 238, 0.15)',
            fill: true,
            tension: 0.3,
            pointRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, ticks: { stepSize: 1 } },
        },
      },
    });
  }

  private renderizarComentariosPorPub(datos: any[]): void {
    this.chartComentariosPub?.destroy();
    this.chartComentariosPub = null;
    if (!datos.length || !this.canvasComentariosPub) return;

    this.chartComentariosPub = new Chart(this.canvasComentariosPub.nativeElement, {
      type: 'doughnut',
      data: {
        labels: datos.map((d) =>
          d.titulo?.length > 28 ? `${d.titulo.slice(0, 28)}…` : d.titulo || 'Sin título',
        ),
        datasets: [
          {
            data: datos.map((d) => d.cantidad),
            backgroundColor: datos.map((_, i) => this.paleta[i % this.paleta.length]),
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom' },
        },
      },
    });
  }

  private destruirGraficos(): void {
    this.chartPubsUsuario?.destroy();
    this.chartComentariosTiempo?.destroy();
    this.chartComentariosPub?.destroy();
  }

  private formatearFechaInput(fecha: Date): string {
    const year = fecha.getFullYear();
    const month = String(fecha.getMonth() + 1).padStart(2, '0');
    const day = String(fecha.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}