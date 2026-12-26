import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Button } from './ui/Button';
import '../landing.css';
import shopImage from '../assets/shop-landing.jpg';
export function LandingPage({section}: {section?: string}) { const [menu, setMenu] = useState(false); return <div className={'dc-landing' + (section ? ' dc-section-' + section : '')}>
<header>
<div className="container nav">
<Link className="brand" to="/"><img className="brand-logo" src="/duka-chapchap-logo.png" alt="Duka Chapchap logo" /></Link>
<nav className="links">
<Link to="/features">Features</Link><Link to="/platform">Platform</Link><Link to="/how-it-works">How it works</Link><Link to="/pricing">Pricing</Link>
</nav>
<div className="actions">
<Link className="btn outline" to="/login">Log in</Link><Link className="btn primary" to="/start">Start free for 21 days →</Link>
</div>
<Button className="mobile" aria-label="Toggle menu" onClick={() => setMenu(!menu)}>☰</Button>
</div>
<div className={menu ? "menu show" : "menu"} id="menu">
<Link to="/features">Features</Link><Link to="/platform">Platform</Link><Link to="/how-it-works">How it works</Link><Link to="/pricing">Pricing</Link><Link to="/start">Start free for 21 days →</Link>
</div>
</header>
<main>
<section className="hero">
<img className="landing-photo" src={shopImage} alt="Shop owner at the point of sale in a neighborhood grocery" width={1536} height={1024}/>
<div className="container hero-grid">
<div>
<div className="eyebrow">
<span className="dot"></span> The operating system for SMEs
            </div>
<h1>Duka <span>Chapchap</span></h1>
<h2 className="hero-promise">Run your business, chapchap.</h2>
<p>
              Duka Chapchap brings sales, stock, finance, customers, tasks and
              business insights together in one simple workspace built for
              growing businesses.
            </p>
<div className="hero-actions">
<Link className="btn primary" to="/start">Start free for 21 days →</Link><Link className="btn outline" to="/features">Explore the platform</Link>
</div>
<div className="note">
              Simple enough for everyday operations. Powerful enough to grow
              with your business.
            </div>
</div>
<div className="mock">
<div className="mock-top">
<strong>Duka Chapchap</strong><span className="status">Business overview · Live</span>
</div>
<div className="mock-body">
<div className="welcome">
<b>Good morning 👋</b><span className="tiny">This month ▾</span>
</div>
<div className="kpis">
<div className="kpi">
<small>Revenue</small><strong>KSh 842K</strong><span className="up">↑ 18.4%</span>
</div>
<div className="kpi">
<small>Orders</small><strong>1,284</strong><span className="up">↑ 12.1%</span>
</div>
<div className="kpi">
<small>Profit</small><strong>KSh 214K</strong><span className="up">↑ 9.7%</span>
</div>
</div>
<div className="chart">
<div className="chart-head">
<span>Revenue trend</span><span>Last 7 days</span>
</div>
<div className="bars">
<i className="bar b1"></i><i className="bar b2"></i><i className="bar b3"></i><i className="bar b4"></i><i className="bar b5"></i><i className="bar b6"></i><i className="bar b7"></i>
</div>
</div>
</div>
</div>
</div>
</section>
<section className="section" id="features">
<div className="container">
<div className="head">
<div className="eyebrow">Everything in one place</div>
<h2>Less paperwork. More control.</h2>
<p>
              Stop jumping between notebooks, spreadsheets and disconnected
              tools. Duka Chapchap gives you one clear view of the business.
            </p>
</div>
<div className="grid6">
<article className="card">
<div className="icon">₵</div>
<h3>Finance &amp; cash flow</h3>
<p>
                Track income, expenses, invoices, cash flow and profitability so
                you always know where the money is going.
              </p>
</article>
<article className="card">
<div className="icon">▣</div>
<h3>CRM &amp; Sales</h3>
<p>
                Keep leads, customers, quotations, orders and follow-ups
                organized from one customer workspace.
              </p>
</article>
<article className="card">
<div className="icon">◫</div>
<h3>Inventory</h3>
<p>
                Monitor stock levels and movement, identify low-stock items and
                stay ahead of replenishment.
              </p>
</article>
<article className="card">
<div className="icon">✓</div>
<h3>Team &amp; Tasks</h3>
<p>
                Assign work, track deadlines and keep daily responsibilities
                visible across your team.
              </p>
</article>
<article className="card">
<div className="icon">⌁</div>
<h3>Analytics</h3>
<p>
                Turn day-to-day activity into simple dashboards, trends and
                useful business signals.
              </p>
</article>
<article className="card">
<div className="icon">⚙</div>
<h3>Workflows &amp; Integrations</h3>
<p>
                Automate repetitive processes and connect the services your
                business depends on as you scale.
              </p>
</article>
</div>
</div>
</section>
<section className="section dark" id="modules">
<div className="container">
<div className="head">
<div className="eyebrow">Inside Duka Chapchap</div>
<h2>One platform. Every important part of the business.</h2>
<p>
              Start with the tools you need today and expand as your operations
              grow.
            </p>
</div>
<div className="modules">
<div className="module">
<span>01 / MONEY</span>
<h3>Finance</h3>
<p>Income, expenses, invoices, cash flow and reports.</p>
</div>
<div className="module">
<span>02 / GROWTH</span>
<h3>CRM &amp; Sales</h3>
<p>Leads, customers, quotations, orders and follow-ups.</p>
</div>
<div className="module">
<span>03 / OPERATIONS</span>
<h3>Inventory</h3>
<p>Products, stock levels, suppliers and purchasing.</p>
</div>
<div className="module">
<span>04 / PEOPLE</span>
<h3>Team &amp; Tasks</h3>
<p>Roles, assignments, deadlines and activity.</p>
</div>
<div className="module">
<span>05 / INSIGHT</span>
<h3>Analytics</h3>
<p>KPIs and dashboards for smarter decisions.</p>
</div>
<div className="module">
<span>06 / CUSTOMER</span>
<h3>Support</h3>
<p>Customer service requests and interaction history.</p>
</div>
<div className="module">
<span>07 / AUTOMATE</span>
<h3>Workflows</h3>
<p>Automate recurring business processes.</p>
</div>
<div className="module">
<span>08 / CONNECT</span>
<h3>Integrations</h3>
<p>Connect payments and the tools you already use.</p>
</div>
</div>
</div>
</section>
<section className="section" id="how">
<div className="container">
<div className="head">
<div className="eyebrow">How it works</div>
<h2>From daily transactions to clear decisions.</h2>
<p>
              Duka Chapchap is designed around the rhythm of real SME
              operations.
            </p>
</div>
<div className="split">
<div className="step">
<div className="num">1</div>
<div>
<h3>Set up your business</h3>
<p>Add your business, products, services and team.</p>
</div>
</div>
<div className="step">
<div className="num">2</div>
<div>
<h3>Run daily operations</h3>
<p>
                  Record sales, expenses, stock movements, customers and tasks.
                </p>
</div>
</div>
<div className="step">
<div className="num">3</div>
<div>
<h3>See what is happening</h3>
<p>
                  Your dashboard turns activity into clear business signals.
                </p>
</div>
</div>
<div className="step">
<div className="num">4</div>
<div>
<h3>Grow with confidence</h3>
<p>
                  Use reports and workflows to make better decisions and scale.
                </p>
</div>
</div>
</div>
</div>
</section>
<section className="section" id="pricing">
<div className="container">
<div className="head">
<div className="eyebrow">Simple pricing</div>
<h2>Plans that grow with your business.</h2>
<p>
              Choose the Duka Chapchap plan that fits your business. All prices
              are billed monthly.
            </p>
</div>
<div className="pricing">
<div className="price">
<h3>Kiosk Starter Pack</h3>
<div className="amount">KSh 399<small>/month</small></div>
<p>For kiosks and small businesses getting organized.</p>
<ul>
<li>Sales and expense tracking</li>
<li>Basic inventory management</li>
<li>A simple business dashboard</li>
<li>Basic financial summaries</li>
<li>One business workspace</li>
<li>Essential customer records</li>
<li>Standard self-service support</li>
</ul>
<Link className="btn outline" to="/checkout" search={{ plan: 'STARTER' }}>Get started</Link>
</div>
<div className="price pop">
<span className="tag">MOST POPULAR</span>
<h3>Biashara Pro</h3>
<div className="amount">KSh 999<small>/month</small></div>
<p>For growing SMEs that need more control.</p>
<ul>
<li>Everything in Kiosk Starter</li>
<li>More comprehensive financial management</li>
<li>Advanced inventory tracking</li>
<li>Customer relationship management</li>
<li>Detailed business reports</li>
<li>Team and task management</li>
<li>Improved business analytics</li>
<li>Selected workflow automation</li>
<li>More generous usage limits</li>
</ul>
<Link className="btn primary" to="/checkout" search={{ plan: 'PRO' }}>Start Biashara Pro</Link>
</div>
<div className="price">
<h3>Multi Branch Enterprise</h3>
<div className="amount">KSh 1,999<small>/month</small></div>
<p>For businesses managing multiple locations.</p>
<ul>
<li>Everything in Biashara Pro</li>
<li>Multi-branch management</li>
<li>Consolidated reporting across locations</li>
<li>Branch-level performance tracking</li>
<li>Advanced user permissions</li>
<li>Centralized inventory oversight</li>
<li>Workflow automation</li>
<li>Supported integrations</li>
<li>Priority support</li>
</ul>
<Link className="btn outline" to="/checkout" search={{ plan: 'MULTI_BRANCH' }}>Choose Enterprise</Link>
</div>
</div>
</div>
</section>
<section className="cta">
<div className="container">
<div className="cta-box">
<h2>Ready to run your business chapchap?</h2>
<p>
              Give your team one place to work, one place to measure performance
              and one clear view of the business.
            </p>
<Link className="btn primary" to="/start">Start free for 21 days →</Link>
</div>
</div>
</section>
</main>
<footer>
<div className="container foot">
<span>© 2026 Duka Chapchap. All rights reserved.</span><span>Built for the next generation of SMEs.</span>
</div>
</footer>

</div>; }
