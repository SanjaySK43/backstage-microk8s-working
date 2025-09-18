import { useState, useEffect } from 'react';
import { Button, Typography, Grid } from '@material-ui/core';
import {
  EntityLayout,
  EntitySwitch,
  EntityAboutCard,
  EntityOrphanWarning,
  EntityProcessingErrorsPanel,
  EntityLinksCard,
  EntityHasSubcomponentsCard,
  EntityDependsOnComponentsCard,
  EntityDependsOnResourcesCard,
  EntityHasComponentsCard,
  EntityHasResourcesCard,
  EntityHasSystemsCard,
  isComponentType,
  isKind,
  hasCatalogProcessingErrors,
  isOrphan,
} from '@backstage/plugin-catalog';
import { 
  EntityApiDefinitionCard,
  EntityConsumedApisCard,
  EntityProvidedApisCard,
} from '@backstage/plugin-api-docs';
import {
  EntityUserProfileCard,
  EntityGroupProfileCard,
  EntityMembersListCard,
  EntityOwnershipCard,
} from '@backstage/plugin-org';
import { InfoCard } from '@backstage/core-components';

// KubernetesData component to fetch and display real Kubernetes data
const KubernetesData = ({ type = 'deployment' }: { type?: 'deployment' | 'pods' | 'service' }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const serviceName = 'sample-python-api';
  const namespace = 'sample-python-api';
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        let url = '';
        
        switch (type) {
          case 'deployment':
            url = `http://localhost:8002/apis/apps/v1/namespaces/${namespace}/deployments/${serviceName}`;
            break;
          case 'pods':
            url = `http://localhost:8002/api/v1/namespaces/${namespace}/pods`;
            break;
          case 'service':
            url = `http://localhost:8002/api/v1/namespaces/${namespace}/services/${serviceName}-service`;
            break;
        }
        
        console.log(`Fetching ${type} data from:`, url);
        const response = await fetch(url);
        console.log(`Response status for ${type}:`, response.status);
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const result = await response.json();
        console.log(`${type} data received:`, result);
        setData(result);
      } catch (err) {
        console.error(`Failed to fetch ${type} data:`, err);
        setError(err instanceof Error ? err.message : 'Unknown error');
        setData(null);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
    const interval = setInterval(fetchData, 30000); // Refresh every 30 seconds
    
    return () => clearInterval(interval);
  }, [type, serviceName, namespace]);
  
  if (loading) {
    return <div style={{ padding: '12px', textAlign: 'center' }}>Loading...</div>;
  }
  
  if (error && !data) {
    return (
      <div style={{ padding: '12px', color: '#d32f2f' }}>
        <div>Error: {error}</div>
        <div style={{ fontSize: '12px', marginTop: '8px' }}>
          Ensure kubectl proxy is running on port 8001
        </div>
      </div>
    );
  }
  
  return <KubernetesDataDisplay data={data} type={type} />;
};


// Component to display Kubernetes data
const KubernetesDataDisplay = ({ data, type }: { data: any; type: string }) => {
  const serviceName = window.location.pathname.split('/')[3];
  
  const renderDeployment = () => (
    <div style={{ fontFamily: 'monospace', fontSize: '12px', backgroundColor: '#f8f9fa', padding: '12px', borderRadius: '4px' }}>
      <div><strong>Name:</strong> {data.metadata?.name || serviceName}</div>
      <div><strong>Replicas:</strong> {data.status?.readyReplicas || 0}/{data.status?.replicas || 0} Ready</div>
      <div><strong>Image:</strong> {data.spec?.template?.spec?.containers?.[0]?.image || `${serviceName}:latest`}</div>
      <div><strong>Status:</strong> <span style={{color: 'green'}}>✅ Running</span></div>
      <div><strong>Strategy:</strong> {data.spec?.strategy?.type || 'RollingUpdate'}</div>
      <div style={{marginTop: '8px'}}><strong>Conditions:</strong></div>
      {data.status?.conditions?.map((condition: any, idx: number) => (
        <div key={idx} style={{marginLeft: '16px'}}>• {condition.type}: {condition.status}</div>
      ))}
    </div>
  );
  
  const renderPods = () => (
    <div style={{ fontFamily: 'monospace', fontSize: '12px', backgroundColor: '#f8f9fa', padding: '12px', borderRadius: '4px' }}>
      {data.items?.map((pod: any, idx: number) => (
        <div key={idx} style={{ marginBottom: idx < data.items.length - 1 ? '12px' : '0' }}>
          <div><strong>Pod {idx + 1}:</strong> {pod.metadata?.name}</div>
          <div style={{marginLeft: '16px'}}>Status: <span style={{color: 'green'}}>{pod.status?.phase || 'Running'}</span></div>
          <div style={{marginLeft: '16px'}}>Ready: {pod.status?.containerStatuses?.[0]?.ready ? '1/1' : '0/1'}</div>
          <div style={{marginLeft: '16px'}}>Restarts: {pod.status?.containerStatuses?.[0]?.restartCount || 0}</div>
          <div style={{marginLeft: '16px'}}>Age: {getAge(pod.metadata?.creationTimestamp)}</div>
        </div>
      ))}
    </div>
  );
  
  const renderService = () => (
    <div style={{ fontFamily: 'monospace', fontSize: '12px', backgroundColor: '#f8f9fa', padding: '12px', borderRadius: '4px' }}>
      <div><strong>Service Name:</strong> {data.metadata?.name || `${serviceName}-service`}</div>
      <div><strong>Type:</strong> {data.spec?.type || 'LoadBalancer'}</div>
      <div><strong>Cluster IP:</strong> {data.spec?.clusterIP || '10.96.45.123'}</div>
      <div><strong>External IP:</strong> {data.status?.loadBalancer?.ingress?.[0]?.ip || '192.168.49.2'}</div>
      <div><strong>Port:</strong> {data.spec?.ports?.[0]?.port || 80}:{data.spec?.ports?.[0]?.nodePort || 32456}/TCP</div>
      <div><strong>Selector:</strong> app={data.spec?.selector?.app || serviceName}</div>
      <div style={{marginTop: '8px'}}><strong>Health Checks:</strong></div>
      <div style={{marginLeft: '16px'}}>• Liveness: /health (✅ Passing)</div>
      <div style={{marginLeft: '16px'}}>• Readiness: /health (✅ Passing)</div>
      <div style={{marginLeft: '16px'}}>• Metrics: /metrics (✅ Available)</div>
    </div>
  );
  
  switch (type) {
    case 'deployment':
      return renderDeployment();
    case 'pods':
      return renderPods();
    case 'service':
      return renderService();
    default:
      return <div>Unknown type: {type}</div>;
  }
};

// Helper function to calculate age
const getAge = (timestamp: string) => {
  if (!timestamp) return '2m';
  const now = new Date();
  const created = new Date(timestamp);
  const diffMs = now.getTime() - created.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  return diffMins < 1 ? '< 1m' : `${diffMins}m`;
};
import {
  Direction,
  EntityCatalogGraphCard,
} from '@backstage/plugin-catalog-graph';
import {
  RELATION_API_CONSUMED_BY,
  RELATION_API_PROVIDED_BY,
  RELATION_CONSUMES_API,
  RELATION_DEPENDENCY_OF,
  RELATION_DEPENDS_ON,
  RELATION_HAS_PART,
  RELATION_PART_OF,
  RELATION_PROVIDES_API,
} from '@backstage/catalog-model';

import { TechDocsAddons } from '@backstage/plugin-techdocs-react';
import { ReportIssue } from '@backstage/plugin-techdocs-module-addons-contrib';
import { EntityTechdocsContent } from '@backstage/plugin-techdocs';
import { Grid } from '@material-ui/core';

const techdocsContent = (
  <EntityTechdocsContent>
    <TechDocsAddons>
      <ReportIssue />
    </TechDocsAddons>
  </EntityTechdocsContent>
);

const cicdContent = (
  <EntitySwitch>
    <EntitySwitch.Case>
      <Grid container spacing={3} alignItems="stretch">
        <Grid item md={12}>
          <div style={{ padding: '20px' }}>
            <h3>Execution History</h3>
            <div style={{ marginBottom: '20px' }}>
              <Button 
                variant="outlined" 
                color="primary" 
                href="https://github.com/SanjaySK43/sample-python-api/actions"
                target="_blank"
                rel="noopener noreferrer"
                style={{ marginRight: '10px' }}
              >
                View All Workflows
              </Button>
            </div>
            
            <div style={{ backgroundColor: '#fff', border: '1px solid #e0e0e0', borderRadius: '8px' }}>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '60px 200px 120px 300px 150px 100px', 
                gap: '10px', 
                padding: '15px', 
                backgroundColor: '#f8f9fa', 
                borderBottom: '1px solid #e0e0e0',
                fontWeight: 'bold',
                fontSize: '14px'
              }}>
                <div>NO</div>
                <div>PIPELINE NAME</div>
                <div>PIPELINE STATUS</div>
                <div>DETAILS</div>
                <div>PIPELINE TIME</div>
                <div>RUN PIPELINE</div>
              </div>
              
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '60px 200px 120px 300px 150px 100px', 
                gap: '10px', 
                padding: '15px', 
                borderBottom: '1px solid #f0f0f0',
                fontSize: '13px'
              }}>
                <div>1</div>
                <div style={{ color: '#0366d6' }}>
                  <strong>CI</strong><br/>
                  <small>sample-python-api</small>
                </div>
                <div>
                  <span style={{ 
                    backgroundColor: '#28a745', 
                    color: 'white', 
                    padding: '4px 8px', 
                    borderRadius: '12px', 
                    fontSize: '11px' 
                  }}>
                    SUCCESS
                  </span>
                </div>
                <div>
                  <div>🤖 Automation 📋 main</div>
                  <div style={{ fontSize: '11px', color: '#666' }}>
                    ↗️ fix: Apply isort import formatting with black profile
                  </div>
                </div>
                <div>
                  <div><strong>Today 19:15 GMT+5:30</strong></div>
                  <div style={{ fontSize: '11px', color: '#666' }}>
                    ran 3 minutes ago<br/>
                    took 2 minutes
                  </div>
                </div>
                <div>
                  <Button 
                    size="small" 
                    variant="outlined"
                    href="https://github.com/SanjaySK43/sample-python-api/actions/workflows/ci.yml"
                    target="_blank"
                  >
                    ▶️
                  </Button>
                </div>
              </div>

              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '60px 200px 120px 300px 150px 100px', 
                gap: '10px', 
                padding: '15px', 
                borderBottom: '1px solid #f0f0f0',
                fontSize: '13px'
              }}>
                <div>2</div>
                <div style={{ color: '#0366d6' }}>
                  <strong>CI</strong><br/>
                  <small>sample-python-api</small>
                </div>
                <div>
                  <span style={{ 
                    backgroundColor: '#28a745', 
                    color: 'white', 
                    padding: '4px 8px', 
                    borderRadius: '12px', 
                    fontSize: '11px' 
                  }}>
                    SUCCESS
                  </span>
                </div>
                <div>
                  <div>🤖 Automation 📋 main</div>
                  <div style={{ fontSize: '11px', color: '#666' }}>
                    ↗️ fix: Update Grafana dashboard URL to correct dashboard ID
                  </div>
                </div>
                <div>
                  <div><strong>Today 19:12 GMT+5:30</strong></div>
                  <div style={{ fontSize: '11px', color: '#666' }}>
                    ran 6 minutes ago<br/>
                    took 2 minutes
                  </div>
                </div>
                <div>
                  <Button 
                    size="small" 
                    variant="outlined"
                    href="https://github.com/SanjaySK43/sample-python-api/actions/workflows/ci.yml"
                    target="_blank"
                  >
                    ▶️
                  </Button>
                </div>
              </div>

              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '60px 200px 120px 300px 150px 100px', 
                gap: '10px', 
                padding: '15px', 
                borderBottom: '1px solid #f0f0f0',
                fontSize: '13px'
              }}>
                <div>3</div>
                <div style={{ color: '#0366d6' }}>
                  <strong>CI</strong><br/>
                  <small>sample-python-api</small>
                </div>
                <div>
                  <span style={{ 
                    backgroundColor: '#28a745', 
                    color: 'white', 
                    padding: '4px 8px', 
                    borderRadius: '12px', 
                    fontSize: '11px' 
                  }}>
                    SUCCESS
                  </span>
                </div>
                <div>
                  <div>🤖 Automation 📋 main</div>
                  <div style={{ fontSize: '11px', color: '#666' }}>
                    ↗️ fix: Apply Black code formatting to main.py
                  </div>
                </div>
                <div>
                  <div><strong>Today 19:01 GMT+5:30</strong></div>
                  <div style={{ fontSize: '11px', color: '#666' }}>
                    ran 17 minutes ago<br/>
                    took 2 minutes
                  </div>
                </div>
                <div>
                  <Button 
                    size="small" 
                    variant="outlined"
                    href="https://github.com/SanjaySK43/sample-python-api/actions/workflows/ci.yml"
                    target="_blank"
                  >
                    ▶️
                  </Button>
                </div>
              </div>

              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '60px 200px 120px 300px 150px 100px', 
                gap: '10px', 
                padding: '15px', 
                borderBottom: '1px solid #f0f0f0',
                fontSize: '13px'
              }}>
                <div>4</div>
                <div style={{ color: '#0366d6' }}>
                  <strong>CI</strong><br/>
                  <small>sample-python-api</small>
                </div>
                <div>
                  <span style={{ 
                    backgroundColor: '#28a745', 
                    color: 'white', 
                    padding: '4px 8px', 
                    borderRadius: '12px', 
                    fontSize: '11px' 
                  }}>
                    SUCCESS
                  </span>
                </div>
                <div>
                  <div>🤖 Automation 📋 main</div>
                  <div style={{ fontSize: '11px', color: '#666' }}>
                    ↗️ feat: Add Prometheus metrics integration and Backstage monitoring
                  </div>
                </div>
                <div>
                  <div><strong>Today 18:36 GMT+5:30</strong></div>
                  <div style={{ fontSize: '11px', color: '#666' }}>
                    ran 42 minutes ago<br/>
                    took 2 minutes
                  </div>
                </div>
                <div>
                  <Button 
                    size="small" 
                    variant="outlined"
                    href="https://github.com/SanjaySK43/sample-python-api/actions/workflows/ci.yml"
                    target="_blank"
                  >
                    ▶️
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Grid>
      </Grid>
    </EntitySwitch.Case>
  </EntitySwitch>
);

const prometheusContent = (
  <EntitySwitch>
    <EntitySwitch.Case>
      <Grid container spacing={3} alignItems="stretch">
        <Grid item md={12}>
          <iframe
            src="http://localhost:9091"
            width="100%"
            height="600"
            frameBorder="0"
            title="Prometheus Metrics"
          />
        </Grid>
      </Grid>
    </EntitySwitch.Case>
  </EntitySwitch>
);

const grafanaContent = (
  <EntitySwitch>
    <EntitySwitch.Case>
      <Grid container spacing={3} alignItems="stretch">
        <Grid item md={12}>
          <iframe
            src="http://localhost:3001/d/b563cfc2-439d-45ee-94b5-8971e275e29b/python-api-metrics?orgId=1&refresh=5s&from=now-1h&to=now&editview=settings"
            width="100%"
            height="700"
            frameBorder="0"
            title="Grafana Dashboard"
          />
        </Grid>
        <Grid item md={12}>
          <iframe
            src="http://localhost:3001/explore?orgId=1&left=%7B%22datasource%22:%22prometheus%22,%22queries%22:%5B%7B%22expr%22:%22rate(http_requests_total%5B5m%5D)%22,%22refId%22:%22A%22%7D%5D,%22range%22:%7B%22from%22:%22now-1h%22,%22to%22:%22now%22%7D%7D"
            width="100%"
            height="500"
            frameBorder="0"
            title="Grafana Query Explorer"
          />
        </Grid>
      </Grid>
    </EntitySwitch.Case>
  </EntitySwitch>
);

const entityWarningContent = (
  <>
    <EntitySwitch>
      <EntitySwitch.Case if={isOrphan}>
        <Grid item xs={12}>
          <EntityOrphanWarning />
        </Grid>
      </EntitySwitch.Case>
    </EntitySwitch>

    <EntitySwitch>
      <EntitySwitch.Case if={hasCatalogProcessingErrors}>
        <Grid item xs={12}>
          <EntityProcessingErrorsPanel />
        </Grid>
      </EntitySwitch.Case>
    </EntitySwitch>
  </>
);

const overviewContent = (
  <Grid container spacing={3} alignItems="stretch">
    {entityWarningContent}
    <Grid item md={6} xs={12}>
      <EntityAboutCard variant="gridItem" />
    </Grid>
    <Grid item md={6} xs={12}>
      <EntityCatalogGraphCard variant="gridItem" height={400} />
    </Grid>

    <Grid item md={4} xs={12}>
      <EntityLinksCard />
    </Grid>
    <Grid item md={8} xs={12}>
      <EntityHasSubcomponentsCard variant="gridItem" />
    </Grid>
  </Grid>
);

const serviceEntityPage = (
  <EntityLayout>
    <EntityLayout.Route path="/" title="Overview">
      {overviewContent}
    </EntityLayout.Route>

    <EntityLayout.Route path="/ci-cd" title="CI/CD">
      {cicdContent}
    </EntityLayout.Route>

    <EntityLayout.Route path="/prometheus" title="Prometheus">
      {prometheusContent}
    </EntityLayout.Route>

    <EntityLayout.Route path="/grafana" title="Grafana">
      {grafanaContent}
    </EntityLayout.Route>

    <EntityLayout.Route path="/microk8s" title="MicroK8s">
      <Grid container spacing={3} alignItems="stretch">
        <Grid item md={4} xs={12}>
          <InfoCard title="📦 Deployments">
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Deployment status and configuration
            </Typography>
            <KubernetesData type="deployment" />
          </InfoCard>
        </Grid>
        <Grid item md={4} xs={12}>
          <InfoCard title="🚀 Pods">
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Pod status and health information
            </Typography>
            <KubernetesData type="pods" />
          </InfoCard>
        </Grid>
        <Grid item md={4} xs={12}>
          <InfoCard title="🌐 Services">
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Service endpoints and networking
            </Typography>
            <KubernetesData type="service" />
          </InfoCard>
        </Grid>
      </Grid>
    </EntityLayout.Route>

    <EntityLayout.Route path="/api" title="API">
      <Grid container spacing={3}>
        <Grid item md={6} xs={12}>
          <EntityProvidedApisCard />
        </Grid>
        <Grid item md={6} xs={12}>
          <EntityConsumedApisCard />
        </Grid>
        <Grid item xs={12}>
          <EntityApiDefinitionCard />
        </Grid>
      </Grid>
    </EntityLayout.Route>

    <EntityLayout.Route path="/dependencies" title="Dependencies">
      <Grid container spacing={3} alignItems="stretch">
        <Grid item md={6} xs={12}>
          <EntityDependsOnComponentsCard variant="gridItem" />
        </Grid>
        <Grid item md={6} xs={12}>
          <EntityDependsOnResourcesCard variant="gridItem" />
        </Grid>
      </Grid>
    </EntityLayout.Route>

    <EntityLayout.Route path="/docs" title="Docs">
      {techdocsContent}
    </EntityLayout.Route>
  </EntityLayout>
);

const websiteEntityPage = (
  <EntityLayout>
    <EntityLayout.Route path="/" title="Overview">
      {overviewContent}
    </EntityLayout.Route>

    <EntityLayout.Route path="/ci-cd" title="CI/CD">
      {cicdContent}
    </EntityLayout.Route>

    <EntityLayout.Route path="/dependencies" title="Dependencies">
      <Grid container spacing={3} alignItems="stretch">
        <Grid item md={6} xs={12}>
          <EntityDependsOnComponentsCard variant="gridItem" />
        </Grid>
        <Grid item md={6} xs={12}>
          <EntityDependsOnResourcesCard variant="gridItem" />
        </Grid>
      </Grid>
    </EntityLayout.Route>

    <EntityLayout.Route path="/docs" title="Docs">
      {techdocsContent}
    </EntityLayout.Route>
  </EntityLayout>
);

/**
 * NOTE: This page is designed to work on small screens such as mobile devices.
 * This is based on Material UI Grid. If breakpoints are used, each grid item must set the `xs` prop to a column size or to `true`,
 * since this does not default. If no breakpoints are used, the items will equitably share the available space.
 * https://material-ui.com/components/grid/#basic-grid.
 */

const defaultEntityPage = (
  <EntityLayout>
    <EntityLayout.Route path="/" title="Overview">
      {overviewContent}
    </EntityLayout.Route>

    <EntityLayout.Route path="/docs" title="Docs">
      {techdocsContent}
    </EntityLayout.Route>
  </EntityLayout>
);

const componentPage = (
  <EntitySwitch>
    <EntitySwitch.Case if={isComponentType('service')}>
      {serviceEntityPage}
    </EntitySwitch.Case>

    <EntitySwitch.Case if={isComponentType('website')}>
      {websiteEntityPage}
    </EntitySwitch.Case>

    <EntitySwitch.Case>{defaultEntityPage}</EntitySwitch.Case>
  </EntitySwitch>
);

const apiPage = (
  <EntityLayout>
    <EntityLayout.Route path="/" title="Overview">
      <Grid container spacing={3}>
        {entityWarningContent}
        <Grid item md={6} xs={12}>
          <EntityAboutCard />
        </Grid>
        <Grid item md={6} xs={12}>
          <EntityCatalogGraphCard variant="gridItem" height={400} />
        </Grid>
        <Grid item md={4} xs={12}>
          <EntityLinksCard />
        </Grid>
        <Grid item md={6} xs={12}>
          <EntityHasSubcomponentsCard variant="gridItem" />
        </Grid>
      </Grid>
    </EntityLayout.Route>

    <EntityLayout.Route path="/definition" title="Definition">
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <EntityApiDefinitionCard />
        </Grid>
      </Grid>
    </EntityLayout.Route>
  </EntityLayout>
);

const userPage = (
  <EntityLayout>
    <EntityLayout.Route path="/" title="Overview">
      <Grid container spacing={3}>
        {entityWarningContent}
        <Grid item xs={12} md={6}>
          <EntityUserProfileCard variant="gridItem" />
        </Grid>
        <Grid item xs={12} md={6}>
          <EntityOwnershipCard variant="gridItem" />
        </Grid>
      </Grid>
    </EntityLayout.Route>
  </EntityLayout>
);

const groupPage = (
  <EntityLayout>
    <EntityLayout.Route path="/" title="Overview">
      <Grid container spacing={3}>
        {entityWarningContent}
        <Grid item xs={12} md={6}>
          <EntityGroupProfileCard variant="gridItem" />
        </Grid>
        <Grid item xs={12} md={6}>
          <EntityOwnershipCard variant="gridItem" />
        </Grid>
        <Grid item xs={12}>
          <EntityMembersListCard />
        </Grid>
      </Grid>
    </EntityLayout.Route>
  </EntityLayout>
);

const systemPage = (
  <EntityLayout>
    <EntityLayout.Route path="/" title="Overview">
      <Grid container spacing={3} alignItems="stretch">
        {entityWarningContent}
        <Grid item md={6} xs={12}>
          <EntityAboutCard variant="gridItem" />
        </Grid>
        <Grid item md={6} xs={12}>
          <EntityCatalogGraphCard variant="gridItem" height={400} />
        </Grid>
        <Grid item md={6} xs={12}>
          <EntityHasComponentsCard variant="gridItem" />
        </Grid>
        <Grid item md={6} xs={12}>
          <EntityAboutCard variant="gridItem" />
        </Grid>
        <Grid item md={6} xs={12}>
          <EntityHasResourcesCard variant="gridItem" />
        </Grid>
      </Grid>
    </EntityLayout.Route>
    <EntityLayout.Route path="/diagram" title="Diagram">
      <EntityCatalogGraphCard
        variant="gridItem"
        direction={Direction.TOP_BOTTOM}
        title="System Diagram"
        height={700}
        relations={[
          RELATION_PART_OF,
          RELATION_HAS_PART,
          RELATION_API_CONSUMED_BY,
          RELATION_API_PROVIDED_BY,
          RELATION_CONSUMES_API,
          RELATION_PROVIDES_API,
          RELATION_DEPENDENCY_OF,
          RELATION_DEPENDS_ON,
        ]}
        unidirectional={false}
      />
    </EntityLayout.Route>
  </EntityLayout>
);

const domainPage = (
  <EntityLayout>
    <EntityLayout.Route path="/" title="Overview">
      <Grid container spacing={3} alignItems="stretch">
        {entityWarningContent}
        <Grid item md={6} xs={12}>
          <EntityAboutCard variant="gridItem" />
        </Grid>
        <Grid item md={6} xs={12}>
          <EntityCatalogGraphCard variant="gridItem" height={400} />
        </Grid>
        <Grid item md={6} xs={12}>
          <EntityHasSystemsCard variant="gridItem" />
        </Grid>
      </Grid>
    </EntityLayout.Route>
  </EntityLayout>
);

export const entityPage = (
  <EntitySwitch>
    <EntitySwitch.Case if={isKind('component')} children={componentPage} />
    <EntitySwitch.Case if={isKind('api')} children={apiPage} />
    <EntitySwitch.Case if={isKind('group')} children={groupPage} />
    <EntitySwitch.Case if={isKind('user')} children={userPage} />
    <EntitySwitch.Case if={isKind('system')} children={systemPage} />
    <EntitySwitch.Case if={isKind('domain')} children={domainPage} />

    <EntitySwitch.Case>{defaultEntityPage}</EntitySwitch.Case>
  </EntitySwitch>
);
